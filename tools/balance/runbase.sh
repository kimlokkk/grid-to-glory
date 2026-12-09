# usage: bash tools/balance/runbase.sh <outdir> <careers> <seasons> ['{"CHN":{...}}']
out=$1; n=$2; y=$3; cfg=$4; mkdir -p $out; rm -f $out/b_*.json $out/done
cd $(dirname $0)/../..
seq 1 $n | xargs -P 4 -I{} sh -c "node tools/balance/baseline.js {} $y 7 '$cfg' > $out/b_{}.json 2>&1"
echo ALLDONE > $out/done
