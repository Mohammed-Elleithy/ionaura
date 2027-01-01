# b.sh NN dir ID parts size : story -> film -> pictures
cd /tmp; python3 $2/s1.py; python3 shake.py $1 $2|cut -c1-60; bash /tmp/t.sh $3 $1 "$4" s ${5:-700x330} | grep -v "^\[" | cut -c1-200
