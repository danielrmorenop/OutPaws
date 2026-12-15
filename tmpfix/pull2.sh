cd ~/OutPaws/deploy
docker compose pull 2>&1 | head -20
echo "=== logged-in registries ==="
grep -o 'ghcr.io\|docker.io' ~/.docker/config.json 2>/dev/null | sort -u
echo "=== auths keys ==="
node -e "const c=require('os').homedir()+'/.docker/config.json';const j=require(c);console.log(Object.keys(j.auths||{}).join(', '));console.log('credStore:', j.credsStore||'none')" < /dev/null 2>/dev/null || python3 -c "import json,os;d=json.load(open(os.path.expanduser('~/.docker/config.json')));print('auths:',list(d.get('auths',{}).keys()));print('credsStore:',d.get('credsStore','none'))"
echo "=== deploy scripts mentioning login ==="
grep -rn "login\|GHCR" ~/OutPaws/deploy/*.sh ~/OutPaws/deploy/*.yml 2>/dev/null | head -8
