#!/usr/bin/env bash
# Contrôle de l'hébergement (lecture seule) : DNS, HTTPS, certificat, version servie, e-mail OVH intact.
set -u
LAST=$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/cloudflare.yml/runs?status=success&per_page=1" -q '.workflow_runs[0].head_sha' 2>/dev/null | cut -c1-8)
echo "Dernière version publiée par la CI : ${LAST:-?}"
for H in speedsweida.com www.speedsweida.com pro.speedsweida.com speedsweida.pages.dev; do
  echo; echo "=== $H"
  echo "DNS  : $(dig +short @1.1.1.1 $H CNAME | tr '\n' ' ') $(dig +short @1.1.1.1 $H A | tr '\n' ' ')"
  C=$(curl -s -o /dev/null -w '%{http_code} %{remote_ip} %{ssl_verify_result}' --max-time 20 "https://$H/?app=go" 2>/dev/null) || C="échec"
  echo "HTTPS: $C (code HTTP, IP, vérif. certificat 0 = valide)"
  SRV=$(curl -sI --max-time 20 "https://$H/" | grep -i '^server:' | tr -d '\r')
  echo "Hébergé par : ${SRV:-?}"
  echo | openssl s_client -servername $H -connect $H:443 2>/dev/null | openssl x509 -noout -issuer -enddate 2>/dev/null | sed 's/^/Certificat : /'
  V=$(curl -s --max-time 20 "https://$H/v.json?d=$(date +%s)" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("v",""))' 2>/dev/null)
  echo "Version servie : ${V:-?} $([ -n "$V" ] && [ "$V" = "$LAST" ] && echo '✔ à jour' || echo '')"
  curl -s -o /dev/null -w "APK Speed Pro : %{http_code}\n" --max-time 30 -r 0-0 "https://$H/apk/SpeedPro.apk"
done
echo; echo "=== E-mail OVH (ne doit pas changer)"
echo "MX  : $(dig +short @1.1.1.1 speedsweida.com MX | tr '\n' ' ')"
echo "SPF : $(dig +short @1.1.1.1 speedsweida.com TXT | grep spf1)"
D=$(dig +short @1.1.1.1 _dmarc.speedsweida.com TXT); echo "DMARC : ${D:-ABSENT}"
K=""; for S in ovhmo-selector-1 ovhmo-selector-2 ovhmo1 ovhmo2 ovhex-selector-1 mail default; do R=$(dig +short @1.1.1.1 $S._domainkey.speedsweida.com CNAME; dig +short @1.1.1.1 $S._domainkey.speedsweida.com TXT); [ -n "$R" ] && { echo "DKIM ($S) : présent → $(echo $R | cut -c1-60)"; K=1; }; done; [ -z "$K" ] && echo "DKIM : ABSENT (à activer chez OVH)"
echo "SMTP OVH ssl0.ovh.net:465 : $(timeout 10 bash -c 'echo | openssl s_client -connect ssl0.ovh.net:465 -quiet 2>/dev/null | head -1' || echo 'injoignable')"
echo; echo "=== Domaines du projet Cloudflare Pages"
curl -s "https://api.cloudflare.com/client/v4/accounts/$CF_A/pages/projects/speedsweida/domains" -H "Authorization: Bearer $CF_T" | python3 -c 'import sys,json; r=json.load(sys.stdin); [print(d["name"], "→", d.get("status"), "| certificat:", (d.get("validation_data") or {}).get("status","-"), (d.get("verification_data") or {}).get("error_message","")) for d in r.get("result",[])]'
