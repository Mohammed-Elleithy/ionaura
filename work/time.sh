# time.sh NN DIR ID [gap] ['{own}'] : after the recording, fit labels to the voice and build again
rm -f $2/tm.json; bash /tmp/mkall.sh $1:$2:$3 >/dev/null; python3 /tmp/settm.py $2 $3 "${@:4}"; bash /tmp/mkall.sh $1:$2:$3
