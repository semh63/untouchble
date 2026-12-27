const fs=require('node:fs');fs.cpSync('public','dist',{recursive:true});fs.copyFileSync('index.html','dist/index.html');
