# Profile pe kaise lagana hai

Is folder ki cheezein `Van1841/Van1841` repo mein jaani chahiye (yeh `HOW-TO.md` chhod ke).

Portfolio folder ke **bahar** kisi jagah pe PowerShell kholo aur yeh chalao.
`<portfolio>` ki jagah apne portfolio folder ka path likhna.

```powershell
git clone https://github.com/Van1841/Van1841.git
cd Van1841
Copy-Item "<portfolio>\github-profile\README.md" . -Force
Copy-Item "<portfolio>\github-profile\assets" . -Recurse -Force
git add .
git commit -m "New pastel animated profile"
git push
```

Purana README replace ho jayega (git history mein safe rahega).

## Text badalna ho

`assets` wali SVG file kisi bhi editor mein kholo, text badlo, aur push kar do.
