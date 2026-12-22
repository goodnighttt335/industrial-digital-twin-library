# 参与贡献 / Contributing

## 开发前原则 / Reuse first

1. **先调研再自建 / Check existing solutions first**：新增功能、组件或重构前，先检查本仓库与作者既有项目中的成熟实现，以及许可清晰、维护良好的开源方案，避免从零重复造轮子或中途反复切换技术栈。
2. **标明来源与许可 / Provenance & licenses**：标明结构参考、作者、修改及许可，仅提交有权分享的内容。禁止提交私有录像、凭据、客户数据、本地绝对路径或临时过程文件。

## 分支与提交规范 / Branch & commit conventions

- **短分支开发**：禁止直接在 `main` 上堆积大团提交。从 `main` 创建短分支，命名格式：
  - `feat/<topic>` · `fix/<topic>` · `refactor/<topic>` · `docs/<topic>` · `test/<topic>` · `ci/<topic>` · `chore/<topic>`
- **小步原子提交 + Conventional Commits**：每次提交只包含一个独立、可理解、可回滚的改动，提交信息统一为：
  - `<type>(<scope>): <简明中文描述>`（**描述使用简体中文**，`feat` / `fix` / `refactor` / `perf` / `style` / `docs` / `test` / `build` / `ci` / `chore`）
  - 启用本地自动校验钩子：`git config core.hooksPath .githooks`
- **合并前检查**：通过验证后再以 `--no-ff` 合并回 `main` 或提交 Pull Request。

## 重建与验证 / Rebuild & verify

1. 按[开发指南](docs/guide.md)运行 `npm run check`、`npm run build:all`、`node src/three/stack/test.js` 与 `python tools/index_v08.py`。
2. 检查工艺到设备往返、拆解复装、标签和窄屏布局。
3. 提交变更说明、验证步骤和必要截图，并明确区分示意动画与经核实的工程数据。

提交原创贡献即表示同意相应的[代码和资产许可](docs/assets.md)。By contributing you agree to the applicable code and asset licenses.