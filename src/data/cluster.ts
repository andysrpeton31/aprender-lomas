export function clusterLevel(count:number){return count>=100?"very-high":count>=30?"high":count>=10?"medium":"low"}
export function clusterTotal(weights:readonly number[]){return weights.reduce((sum,n)=>sum+n,0)}
