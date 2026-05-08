$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
$env:VERCEL_TOKEN = "vca_14wZChIkwtpwwzFcTnAp7VVn9dexe8J8NdFp51YLJPOdRe6iAr0xcdcf"
Set-Location "C:\Users\AamirM\Desktop\glowboard"
& "C:\Program Files\nodejs\node.exe" "C:\Users\AamirM\AppData\Roaming\com.vercel.cli\Data\..\..\..\vercel\node_modules\vercel\dist\index.js" --prod --yes 2>&1
