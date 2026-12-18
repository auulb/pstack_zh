#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const skillsRoot = path.join(repoRoot, "skills");
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "manifest.json"), "utf8"));

const argv = process.argv.slice(2);
const checkInstall = argv.includes("--check-install");
const sliceMode = argv.includes("--slice");
const upstreamIdx = argv.indexOf("--upstream");
let upstreamRoot = null;
if (upstreamIdx >= 0) {
  upstreamRoot = argv[upstreamIdx + 1] || null;
  if (!upstreamRoot || upstreamRoot.startsWith("--") || !fs.existsSync(upstreamRoot)) {
    console.error(`ERROR: --upstream requires an existing directory path (got: ${upstreamRoot || "<missing>"}).`);
    process.exit(2);
  }
}
const targetDir = process.env.TARGET_DIR || path.join(os.homedir(), ".gemini", "config", "skills");

const upstreamNames = manifest.skills.map((s) => s.upstreamName);
const sortedUpstreamNames = [...upstreamNames].sort((a, b) => b.length - a.length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Detect leaked un-suffixed /<upstreamName> slash commands outside code blocks & paths
const slashSkillRe = new RegExp(
  `(?<![A-Za-z0-9_./:-])/(${sortedUpstreamNames.map(esc).join("|")})(?![A-Za-z0-9_/-])`,
  "g"
);
// Detect leaked ../<upstreamName>/SKILL.md
const siblingPathRe = new RegExp(
  `\\.\\./(${sortedUpstreamNames.map(esc).join("|")})/SKILL\\.md`,
  "g"
);
// Detect wrong collision names (/tdd_zh or /teach_zh without pstack- prefix)
const badCollisionRe = /(?<![A-Za-z0-9_.-])(\/?(tdd|teach)_zh|\.\.\/(tdd|teach)_zh\/SKILL\.md)(?![A-Za-z0-9_-])/g;

const cjkRe = /[\u4e00-\u9fff]/;
const errors = [];
const warnings = [];

const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function parseFrontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const bodyStartLine = m[0].slice(0, m[0].length - m[2].length).split("\n").length;
  return { raw: m[1], body: m[2], bodyStartLine };
}

// Mask fenced code blocks with equal numbers of newlines so reported line numbers stay exact
function maskFencedCodePreserveLines(text) {
  return text.replace(/```[\s\S]*?```/g, (block) => "\n".repeat(block.split("\n").length - 1));
}

function checkRelativeLinks(filePath, content, allowMissingSiblingInSlice, enforceInsideSkillsRoot) {
  const stripped = content.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]+`/g, "");
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(stripped)) !== null) {
    let target = m[1].trim();
    if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split(/\s+/)[0].split("#")[0];
    if (!target) continue;
    if (/^(docs\/|\.?\/?docs\/|~\.|<|\{|path\/to\/|\.\/lessons\/|\.\/reference\/|\.\/assets\/)/.test(target) || target.includes("<") || target.includes("{")) {
      continue;
    }
    const resolved = path.resolve(path.dirname(filePath), target);
    if (enforceInsideSkillsRoot) {
      const relToSkills = path.relative(skillsRoot, resolved);
      if (relToSkills.startsWith("..") || path.isAbsolute(relToSkills)) {
        err(`Symlink-unsafe relative link escaping skills/ in ${path.relative(repoRoot, filePath)}: (${m[1]})`);
        continue;
      }
    }
    if (!fs.existsSync(resolved)) {
      if (allowMissingSiblingInSlice && target.startsWith("../") && target.endsWith("/SKILL.md")) {
        continue;
      }
      err(`Broken relative link in ${path.relative(repoRoot, filePath)}: (${m[1]}) -> ${resolved}`);
    }
  }
}

function checkUntranslatedProseLines(relLabel, text, startLineOffset) {
  const masked = maskFencedCodePreserveLines(text);
  const lines = masked.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].trim();
    if (!s || s.startsWith("|") || s.startsWith("http") || s.startsWith("# ")) continue;
    if (!cjkRe.test(s)) {
      const words = s.match(/[A-Za-z]{2,}/g) || [];
      if (words.length >= 20) {
        err(`Possible untranslated English line (${words.length} words) at ${relLabel}:${startLineOffset + i}: ${s.slice(0, 100)}`);
      }
    }
  }
}

let skillsChecked = 0;
let mdChecked = 0;
const yamlFrontmattersToCheck = [];

// 1. Check skills
for (const skill of manifest.skills) {
  const skillDir = path.join(repoRoot, skill.localPath);
  const skillMdPath = path.join(skillDir, "SKILL.md");

  if (!fs.existsSync(skillMdPath)) {
    if (sliceMode) continue;
    err(`Missing SKILL.md: ${skill.localPath}/SKILL.md`);
    continue;
  }

  skillsChecked++;

  for (const relMd of skill.mdFiles) {
    const mdPath = path.join(skillDir, relMd);
    if (!fs.existsSync(mdPath)) {
      err(`Missing markdown file: ${skill.localPath}/${relMd}`);
      continue;
    }
    mdChecked++;
    const content = fs.readFileSync(mdPath, "utf8");
    if (!content.trim()) {
      err(`Empty markdown file: ${skill.localPath}/${relMd}`);
      continue;
    }

    let bodyToCheck = content;
    let bodyStartLine = 1;
    if (relMd === "SKILL.md") {
      const fm = parseFrontmatter(content);
      if (!fm) {
        err(`Invalid or missing YAML frontmatter in ${skill.localPath}/SKILL.md`);
      } else {
        bodyToCheck = fm.body;
        bodyStartLine = fm.bodyStartLine;
        yamlFrontmattersToCheck.push({ label: `${skill.localPath}/SKILL.md`, raw: fm.raw });

        const nameMatch = fm.raw.match(/^name:\s*(.+)$/m);
        const descMatch = fm.raw.match(/^description:\s*(.+)$/m);
        const dmiMatch = fm.raw.match(/^disable-model-invocation:\s*true\s*$/m);

        const actualName = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : null;
        if (actualName !== skill.name) {
          err(`Frontmatter name mismatch in ${skill.localPath}/SKILL.md: expected "${skill.name}", got "${actualName}"`);
        }
        if (!descMatch) {
          err(`Missing description in ${skill.localPath}/SKILL.md`);
        } else {
          const descVal = descMatch[1].trim().replace(/^["']|["']$/g, "");
          if (!descVal.startsWith("[中文] ")) {
            err(`Description missing "[中文] " prefix in ${skill.localPath}/SKILL.md: ${descVal}`);
          }
          if (!cjkRe.test(descVal)) {
            err(`Description contains no Chinese characters in ${skill.localPath}/SKILL.md`);
          }
        }
        if (!dmiMatch) {
          err(`Missing "disable-model-invocation: true" in ${skill.localPath}/SKILL.md`);
        }
        if (skill.name === "poteto-mode_zh") {
          if (!/^icon:\s*crown\s*$/m.test(fm.raw) || !/^color:\s*yellow\s*$/m.test(fm.raw)) {
            err(`poteto-mode_zh missing preserved icon/color frontmatter`);
          }
        }
        if (skill.name === "typescript-best-practices_zh") {
          if (!/^paths:/m.test(fm.raw)) {
            err(`typescript-best-practices_zh missing preserved paths frontmatter`);
          }
        }
      }
    }

    if (!cjkRe.test(bodyToCheck)) {
      err(`Body contains no Chinese characters: ${skill.localPath}/${relMd}`);
    }

    const nonCode = bodyToCheck.replace(/```[\s\S]*?```/g, "");
    for (const m of nonCode.matchAll(slashSkillRe)) {
      err(`Un-suffixed slash command "/${m[1]}" in ${skill.localPath}/${relMd}`);
    }
    for (const m of bodyToCheck.matchAll(siblingPathRe)) {
      err(`Un-suffixed sibling skill path "../${m[1]}/SKILL.md" in ${skill.localPath}/${relMd}`);
    }
    for (const m of nonCode.matchAll(badCollisionRe)) {
      err(`Collision-unsafe reference "${m[0]}" (must use pstack-tdd_zh / pstack-teach_zh) in ${skill.localPath}/${relMd}`);
    }

    checkRelativeLinks(mdPath, content, sliceMode, true);
    checkUntranslatedProseLines(`${skill.localPath}/${relMd}`, bodyToCheck, bodyStartLine);

    if (upstreamRoot) {
      const upMd = path.join(upstreamRoot, skill.upstreamPath, relMd);
      if (fs.existsSync(upMd)) {
        const l1 = fs.readFileSync(upMd, "utf8").split("\n").length;
        const l2 = content.split("\n").length;
        const ratio = l2 / Math.max(l1, 1);
        if (l1 >= 15 && (ratio < 0.65 || ratio > 1.75)) {
          warn(`Line count ratio ${ratio.toFixed(2)} (${l1} -> ${l2}) in ${skill.localPath}/${relMd}`);
        }
      }
    }
  }
}

// 2. Check unslop_zh stable rule numbers if present
const unslopPath = path.join(repoRoot, "skills/unslop_zh/SKILL.md");
if (fs.existsSync(unslopPath)) {
  const unslopTxt = fs.readFileSync(unslopPath, "utf8");
  const expectedNums = [3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33];
  for (const n of expectedNums) {
    const re = new RegExp(`^${n}\\.\\s`, "m");
    if (!re.test(unslopTxt)) {
      err(`unslop_zh missing stable rule number ${n}.`);
    }
  }
}

// 3. Check dual-copy parity, YAML, links & slash commands for agents & harness docs
for (const agent of manifest.agents) {
  const rootCopy = path.join(repoRoot, agent.localPath);
  const skillCopy = path.join(repoRoot, agent.skillCopy);
  const rootExists = fs.existsSync(rootCopy);
  const skillExists = fs.existsSync(skillCopy);
  if (!sliceMode && (!rootExists || !skillExists)) {
    err(`Missing agent dual copy: ${agent.localPath} (${rootExists}) vs ${agent.skillCopy} (${skillExists})`);
  } else if (rootExists && skillExists) {
    if (sha256(rootCopy) !== sha256(skillCopy)) {
      err(`Agent copy mismatch: ${agent.localPath} != ${agent.skillCopy}`);
    }
    const content = fs.readFileSync(rootCopy, "utf8");
    const fm = parseFrontmatter(content);
    if (!fm) {
      err(`Invalid or missing YAML frontmatter in ${agent.localPath}`);
    } else {
      yamlFrontmattersToCheck.push({ label: agent.localPath, raw: fm.raw });
      const descMatch = fm.raw.match(/^description:\s*(.+)$/m);
      const descVal = descMatch ? descMatch[1].trim().replace(/^["']|["']$/g, "") : "";
      if (!descVal.startsWith("[中文] ")) {
        err(`Agent description missing "[中文] " prefix in ${agent.localPath}`);
      }
      const nonCode = fm.body.replace(/```[\s\S]*?```/g, "");
      for (const m of nonCode.matchAll(slashSkillRe)) {
        err(`Un-suffixed slash command "/${m[1]}" in ${agent.localPath}`);
      }
      for (const m of nonCode.matchAll(badCollisionRe)) {
        err(`Collision-unsafe reference "${m[0]}" in ${agent.localPath}`);
      }
      checkRelativeLinks(skillCopy, content, sliceMode, true);
      checkUntranslatedProseLines(agent.localPath, fm.body, fm.bodyStartLine);
    }
    if (!cjkRe.test(content)) {
      err(`Agent file not localized to Chinese: ${agent.localPath}`);
    }
  }
}

for (const hd of manifest.harnessDocs) {
  const rootCopy = path.join(repoRoot, hd.localPath);
  if (!fs.existsSync(rootCopy)) {
    err(`Missing harness doc: ${hd.localPath}`);
    continue;
  }
  const content = fs.readFileSync(rootCopy, "utf8");
  if (!cjkRe.test(content)) {
    err(`Harness doc not localized to Chinese: ${hd.localPath}`);
  }
  checkRelativeLinks(rootCopy, content, sliceMode, false);
  for (const sc of hd.skillCopies || []) {
    const scPath = path.join(repoRoot, sc);
    const parentSkillMd = path.join(path.dirname(path.dirname(scPath)), "SKILL.md");
    if (sliceMode && !fs.existsSync(parentSkillMd)) continue;
    if (!fs.existsSync(scPath)) {
      err(`Missing skill harness copy: ${sc}`);
    } else if (sha256(rootCopy) !== sha256(scPath)) {
      err(`Harness copy mismatch: ${hd.localPath} != ${sc}`);
    }
  }
}

// 4. Validate all YAML frontmatters (skills + agents) using Ruby standard library
if (yamlFrontmattersToCheck.length > 0) {
  try {
    const payload = JSON.stringify(yamlFrontmattersToCheck);
    execFileSync(
      "ruby",
      [
        "-ryaml",
        "-rjson",
        "-e",
        `items = JSON.parse(STDIN.read); errs = []; items.each { |it| begin; YAML.safe_load(it['raw']); rescue => e; errs << "#{it['label']}: #{e.message}"; end }; if !errs.empty?; STDERR.puts(errs.join("\\n")); exit 1; end`,
      ],
      { input: payload, stdio: ["pipe", "pipe", "pipe"] }
    );
  } catch (e) {
    err(`YAML syntax error(s):\n${e.stderr ? e.stderr.toString().trim() : e.message}`);
  }
}

// 5. Optional upstream verbatim SHA-256 check across all 514 verbatim files
let verbatimChecked = 0;
if (upstreamRoot) {
  let upstreamSkillsFound = 0;
  for (const skill of manifest.skills) {
    const upDir = path.join(upstreamRoot, skill.upstreamPath);
    const dstDir = path.join(repoRoot, skill.localPath);
    if (!fs.existsSync(upDir)) {
      err(`Missing upstream skill dir under --upstream: ${upDir}`);
      continue;
    }
    upstreamSkillsFound++;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const abs = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(abs);
        } else {
          const rel = path.relative(upDir, abs);
          const inScripts = rel.startsWith("scripts/") || rel.startsWith("scripts" + path.sep);
          if (!entry.name.endsWith(".md") || inScripts) {
            const dst = path.join(dstDir, rel);
            verbatimChecked++;
            if (!fs.existsSync(dst)) {
              err(`Missing verbatim file: ${skill.localPath}/${rel}`);
            } else if (sha256(abs) !== sha256(dst)) {
              err(`Verbatim SHA-256 mismatch: ${skill.localPath}/${rel}`);
            }
          }
        }
      }
    };
    walk(upDir);
  }
  if (upstreamSkillsFound === 0 || verbatimChecked === 0) {
    err(`--upstream verification checked 0 expected verbatim files (found ${upstreamSkillsFound} skills)`);
  }
}

// 6. Optional local install check (using lstatSync to catch broken/dangling symlinks!)
let symlinksOk = 0;
let mattOk = 0;
if (checkInstall) {
  for (const skill of manifest.skills) {
    const expectedTarget = path.join(repoRoot, skill.localPath);
    const linkPath = path.join(targetDir, skill.name);
    if (sliceMode && !fs.existsSync(path.join(expectedTarget, "SKILL.md"))) continue;
    let st;
    try {
      st = fs.lstatSync(linkPath);
    } catch (e) {
      if (e.code === "ENOENT") {
        err(`Missing installed symlink: ${linkPath}`);
        continue;
      }
      throw e;
    }
    if (!st.isSymbolicLink()) {
      err(`Installed path is not a symlink: ${linkPath}`);
    } else {
      const real = fs.readlinkSync(linkPath);
      if (real !== expectedTarget) {
        err(`Symlink mismatch for ${skill.name}: points to ${real}, expected ${expectedTarget}`);
      } else if (!fs.existsSync(path.join(linkPath, "SKILL.md"))) {
        err(`Broken/dangling symlink or unreadable SKILL.md: ${linkPath} -> ${real}`);
      } else {
        symlinksOk++;
      }
    }
  }
  // Ensure matt_zh collision targets remain valid symlinks pointing to matt_zh
  for (const mattName of ["tdd_zh", "teach_zh"]) {
    const mp = path.join(targetDir, mattName);
    let st;
    try {
      st = fs.lstatSync(mp);
    } catch (e) {
      if (e.code === "ENOENT") continue;
      throw e;
    }
    if (st.isSymbolicLink()) {
      const real = fs.readlinkSync(mp);
      if (!real.includes("/matt_zh/")) {
        err(`Unexpected symlink target for matt_zh skill ${mattName}: ${real}`);
      } else if (!fs.existsSync(path.join(mp, "SKILL.md"))) {
        err(`Broken/dangling symlink for matt_zh skill ${mattName}: ${mp} -> ${real}`);
      } else {
        mattOk++;
      }
    }
  }
}

console.log(`Checked: ${skillsChecked}/${manifest.skills.length} skills, ${mdChecked} markdown files, ${yamlFrontmattersToCheck.length} YAML frontmatters${upstreamRoot ? `, ${verbatimChecked} verbatim files` : ""}.`);
if (checkInstall) {
  console.log(`Install check (${targetDir}): ${symlinksOk}/${skillsChecked} pstack_zh symlinks valid${mattOk ? `, ${mattOk}/2 matt_zh collision guards intact` : ""}.`);
}
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("ALL CHECKS PASSED.");
