// ---------- Mühimmat, araştırma, filo ----------
function ammoCap(n){return AMMO_BASE_CAP+2*natProjEff(n.id,'ammo')/0.5;}
function ammoMul(n){if(!CX())return 1;const a=n.ammo===undefined?4:n.ammo;return a>=1?1:0.55+0.45*Math.max(0,a);}
function techBonus(n){return 0.25*(1-Math.exp(-(n.rp||0)/400));}
function ammoCost(n){return Math.max(1,econ(n).revenue*0.12*(1-0.06*indLevel(n)));}
function buyAmmo(n){const c=ammoCost(n);n.treasury-=c;n.ammo=Math.min(ammoCap(n),(n.ammo||0)+1);return c;}
function eqMods(n){const ind=indLevel(n);const war=warsOf(n.id).length>0;return (1-0.06*ind)*(war&&ind<3?(ind<1?1.25:1.1):1);}
