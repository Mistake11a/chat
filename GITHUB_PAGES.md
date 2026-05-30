# GitHub Pages 发布说明

## 当前入口

- 打开仓库 Pages 根地址会进入 `index.html` 登录页。
- 登录成功后跳转到 `texts/chat.html`。
- 账号：`ppp&bubu`
- 密码：`bubu&ppp`

## 重要安全说明

GitHub Pages 是静态托管，不能做真正的后端登录鉴权。当前方案可以挡住普通直接访问，但如果仓库是公开的，别人仍然可以查看源码和资源文件。

如果聊天内容需要真正保密，建议使用私有仓库，或者部署到支持服务端鉴权的平台。

## 当前项目体积问题

这个目录当前约 1.45GB，并且有两个文件超过 GitHub 普通仓库单文件 100MB 限制：

- `file/pptx/37114_中铁-3.pptx`
- `file/exe/22054_DesktopPet .exe`

GitHub Pages 站点也不适合发布超过 1GB 的内容。发布前建议压缩、删除、拆分或改用网盘/对象存储外链处理这些大文件。

## 推荐发布步骤

1. 在 GitHub 新建一个仓库，建议设为 Private。
2. 处理超过 100MB 的文件，并把项目总大小压到 1GB 以内。
3. 在本目录执行：

```powershell
git init
git add .
git commit -m "Add protected chat page"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

4. 进入仓库 `Settings -> Pages`。
5. Source 选择 `Deploy from a branch`。
6. Branch 选择 `main` 和 `/root`。
7. 等待 GitHub Pages 生成网址后，打开该网址即可看到登录页。
