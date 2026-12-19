# 预览和发布网站

1. **核对改动范围。** 在仓库根目录运行 `git status -sb -uall` 和 `git diff`。查看新增文件，核对页面引用的图片、视频、字体和脚本。按[交付范围](../specs/site.md#交付范围)区分本次改动和已有本地文件。
2. **刷新本地预览。** 重新生成受影响的页面。预览服务缓存了 Markdown 或数据时，重启本次使用的预览服务。按[网站工作流](../WORKFLOW.md)检查改动涉及的栏目。改了共享样式或模板时，也检查复用它的页面。文档改动核对相对链接、锚点和构建排除项。运行 `git diff --check`。只做本地修改时，在这里交付预览地址或文档路径。
3. **检查暂存内容。** 提交前用 `git add -- <路径>` 逐项暂存。检查 `git diff --cached` 和 `git diff --cached --check`，核对新增、改名和删除的文件。按[写作约定](../AGENTS.md#写作)拟定提交消息，提交后用 `git rev-parse HEAD` 记录完整提交号。用户只要求提交时，到此为止。
4. **推送发布分支。** 本站从 `master` 根目录发布，推送该分支会触发部署。推送前运行 `git fetch origin master` 和 `git status -sb`，核对远端新增提交和本地待推送的提交。确认范围后运行 `git push origin master`。
5. **跟踪本次部署。** 用 `gh run list --commit "$(git rev-parse HEAD)"` 找到对应的 Pages 运行记录。运行 `gh run watch <运行编号> --exit-status`。再用 `gh api repos/jwu/jwu.github.io/pages/builds/latest --jq '[.status,.commit]'` 核对状态和提交号。构建失败时查看 `gh run view <运行编号> --log-failed`。
6. **复查线上结果。** 打开[线上网站](https://jwu.github.io/)，从栏目入口重复受影响的操作。核对新页面的实际内容和资源版本。遇到超时就单独重试。遇到旧缓存时，核对带版本参数的资源和原地址。报告提交、部署记录、线上链接、检查结果及尚未解决的问题。
