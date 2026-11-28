# Builds index.html (the live page) from game.html. Run after every change to game.html.
$d = $PSScriptRoot
$pub = 'ca-pub-4340369336301723'
$head = @"
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0c1a1c">
<meta name="google-adsense-account" content="$pub">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=$pub" crossorigin="anonymous"></script>

"@
$body = [IO.File]::ReadAllText("$d\game.html")
[IO.File]::WriteAllText("$d\index.html", $head + $body + "`n</html>`n", (New-Object Text.UTF8Encoding $false))
"index.html built"
