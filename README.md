# Bottle Timer（計測システム Web版）

「知的処理を応用したロボット開発」の計測システム `bottle_timer.py`（OpenCV + pygame）をブラウザで動くようにしたものです。
インストール不要で、PC・タブレット・スマートフォンのブラウザから使えます。

## 機能（元の Python 版と同じ）

- **SETUP**：タイマーを 5:00 にし、10 個の円のうち 7 個を緑・3 個をピンクにランダム配置。GreenBottle=7、RedBottle=3
- **START / PAUSE**：タイマーの開始・一時停止。0:00 で止まり、880 Hz のブザーが 3 秒鳴る
- **▲ / ▼**：GreenBottle・RedBottle の本数を増減
- **スコア** = (7 − GreenBottle) × 3 + RedBottle × 3 − (3 − RedBottle) × 3（0 未満は 0）

Web 版で追加したもの：画面サイズに合わせた拡大縮小、全画面表示、キーボード操作、タブが裏にあっても時間がずれない計時。

| キー | 操作 |
|---|---|
| S | SETUP |
| Space | START / PAUSE 切り替え |
| G / Shift+G | GreenBottle 増 / 減 |
| R / Shift+R | RedBottle 増 / 減 |
| F | 全画面 |
| ? | 操作方法 |

> ブラウザは利用者が一度画面を操作するまで音を出せません。SETUP や START を押せばブザーが鳴るようになります。

## ファイル構成

```
index.html   画面
style.css    見た目（Inter フォント。オフライン時は OS 標準フォントで表示）
app.js       タイマー・スコア・ブザーの処理
.nojekyll    GitHub Pages で Jekyll 処理をしない指定
```

ビルド不要の静的ファイルだけです。

## 手元で動かす

`index.html` をブラウザで開くだけで動きます。サーバで確かめる場合：

```
python -m http.server 8000
```

→ http://localhost:8000/

## GitHub Pages で公開する

1. GitHub で新しいリポジトリを作り、このフォルダのファイルをリポジトリ直下に置いて push する
2. リポジトリの **Settings → Pages** を開く
3. **Build and deployment** の Source を「Deploy from a branch」、Branch を `main` / `/ (root)` にして Save
4. 1〜2 分後に `https://<ユーザー名または組織名>.github.io/<リポジトリ名>/` で公開される

注意：非公開（Private）リポジトリで Pages を使うには、GitHub の有料プラン（組織なら Team / Enterprise）が必要です。
公開されたページは、リポジトリが非公開でも URL を知っていれば誰でも見られます。
