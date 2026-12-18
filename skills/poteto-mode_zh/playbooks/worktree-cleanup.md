### Worktree 与模拟器清理（Worktree and simulator cleanup）

1. 快照与审计。先记录 `df -h /`，然后运行 `scripts/worktree-audit.sh [-b <pr-base-ref>] [repo-path]`（遵循 **`principle-build-the-lever_zh`**，`../../principle-build-the-lever_zh/SKILL.md`）。不传 `-b` 时默认对照 `origin/HEAD` 判断 `MERGED`，因此当 PR 指向其他目标分支时须传入 `-b origin/<branch>`。脚本从 `git worktree list` 读取真实路径而非手工拼凑——手写 `myrepo-worktrees/x` 会漏掉位于 `.cursor/worktrees/myrepo/x` 下的目录（遵循 **`principle-encode-lessons-in-structure_zh`**，`../../principle-encode-lessons-in-structure_zh/SKILL.md`）。它会按体积、存放时长、合并状态、未提交改动、PR 状态以及最近触碰过该目录的会话对每个 worktree 分类并给出建议分桶。扫描历史会话转录较慢，放到后台运行。
2. 分桶只是建议，不是删除许可。置顶会话与活跃会话才是唯一真实依据（遵循 **`principle-prove-it-works_zh`**，`../../principle-prove-it-works_zh/SKILL.md`）。从用户处或侧边栏获取这份清单，逐一交叉核对每个候选目录。工具脚本曾把用户置顶的 worktree 误标为 `safe`，因此永远以置顶清单为准。
3. 删除前核实占用情况。对每一条 `verify-recent-chat` 或任何存疑条目，扇出子代理读取对应会话转录，汇报该会话是否置顶或仍在进行、触碰了哪些 worktree（遵循 **`principle-guard-the-context-window_zh`**，`../../principle-guard-the-context-window_zh/SKILL.md`，因为转录属于大体积数据）。置顶会话常会通过后台子代理在同级 worktree 里派生 arena 与复现工作树，即便这些目录名从未出现在侧边栏，它们也处于使用中。按主文档「子代理」章节选定推理档位。
4. 涉及不可逆数据丢失时必须暂停。`wip:N` 表示有 N 个已跟踪文件的未提交编辑：先展示 diff 并取得决策再动，因为删除干净的 worktree 可从分支找回，但未提交改动一删即永久丢失。`scratch:N` 是未跟踪的一次性文件，可安全清理，但须列出文件名。按「自主性」章节：干净、已合并且未被占用的可直接清理；`wip` 与占用中的必须暂停确认。
5. 清理已确认集合。逐路径执行 `git worktree remove --force <path>`；若目录因被 gitignore 的构建产物残留未删净，再执行 `rm -rf` 后跑 `git worktree prune`。分支引用仍会保留，不会丢失提交。最后重跑 `df -h /` 并重新列出 worktree 确认结果。
6. 模拟器及其他空间回收项。模拟器通常是第二大空间来源：执行 `xcrun simctl --set testing delete all`（XCTestDevices 克隆体）、`xcrun simctl delete unavailable`，以及 `xcrun simctl runtime list` 后用 `runtime delete <id>` 清理旧运行时。需要更多空间时再看：Xcode 的 `DerivedData` 与 `iOS DeviceSupport`、`~/Library/Application Support/Cursor`（如 `state.vscdb.backup`，以及 `snapshots/roots/<root>` 中按工作区目录名膨胀的快照）与包管理缓存（pnpm、uv、brew、yarn）。只清理用户未要求保留的缓存。

这是唯一一份会在没有代码审查兜底的情况下删除用户本地状态的 Playbook，因此上述所有门禁就是你的代码审查。

**回复要求：** 清理前后的 `df -h /` 与释放空间量、已移除的 worktree 清单，以及每个被保留目录的一行理由（被哪个会话占用，或存在未提交改动）。
