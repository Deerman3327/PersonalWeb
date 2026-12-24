(()=>{
/* Sprite bounds and cumulative opaque area of each pastry. */
var CakeAtlas = {"food":[{"box":[38,17,743,493],"mass":[0,0,2,3,26,89,178,285,405,539,684,853,1070,1325,1608,1916,2245,2591,2956,3338,3735,4145,4568,5006,5454,5911,6374,6842,7320,7808,8307,8815,9331,9859,10398,10949,11508,12075,12651,13235,13824,14421,15026,15639,16261,16891,17533,18183,18845,19519,20202,20893,21594,22304,23024,23753,24491,25239,25996,26762,27536,28319,29111,29911,30722,31542,32369,33204,34047,34899,35758,36627,37502,38387,39278,40177,41083,41997,42919,43848,44785,45727,46677,47632,48596,49566,50544,51530,52522,53521,54526,55538,56556,57583,58616,59657,60702,61752,62809,63872,64943,66017,67099,68185,69278,70378,71484,72597,73715,74839,75968,77103,78244,79391,80542,81699,82861,84029,85203,86382,87568,88758,89956,91158,92365,93577,94794,96017,97244,98477,99714,100957,102203,103454,104709,105969,107233,108503,109777,111055,112338,113625,114916,116212,117513,118818,120128,121441,122758,124079,125405,126736,128070,129409,130751,132098,133447,134802,136159,137520,138884,140252,141624,142999,144380,145763,147152,148543,149940,151340,152742,154150,155560,156974,158390,159811,161234,162662,164092,165525,166963,168403,169849,171296,172748,174202,175661,177121,178584,180051,181519,182992,184467,185947,187428,188915,190405,191899,193396,194895,196399,197904,199413,200923,202437,203954,205473,206996,208520,210050,211581,213116,214652,216191,217732,219275,220822,222371,223924,225478,227036,228594,230156,231720,233289,234861,236435,238012,239590,241170,242752,244338,245923,247512,249102,250695,252290,253886,255486,257087,258691,260297,261905,263516,265127,266740,268355,269972,271590,273210,274831,276454,278077,279703,281332,282962,284593,286226,287859,289494,291129,292766,294406,296046,297688,299330,300974,302618,304265,305912,307560,309209,310859,312511,314163,315817,317471,319128,320784,322441,324099,325757,327420,329082,330746,332411,334076,335741,337408,339074,340740,342406,344073,345741,347407,349075,350742,352411,354079,355747,357417,359086,360756,362425,364095,365764,367436,369110,370786,372465,374145,375830,377517,379209,380902,382598,384295,385996,387700,389405,391114,392823,394535,396250,397968,399688,401412,403140,404870,406603,408337,410073,411811,413552,415294,417037,418784,420532,422283,424034,425790,427548,429311,431074,432838,434605,436373,438143,439913,441685,443458,445232,447008,448786,450565,452347,454131,455916,457702,459489,461278,463068,464859,466651,468446,470242,472039,473837,475636,477437,479239,481042,482847,484653,486459,488268,490074,491882,493690,495500,497308,499116,500926,502735,504548,506361,508175,509989,511804,513619,515434,517250,519065,520881,522695,524511,526326,528141,529955,531770,533586,535401,537216,539028,540842,542652,544463,546271,548081,549890,551698,553506,555313,557120,558925,560730,562533,564335,566138,567940,569743,571545,573348,575150,576953,578756,580559,582362,584167,585973,587778,589583,591387,593192,594995,596799,598602,600405,602209,604011,605813,607613,609414,611214,613014,614812,616608,618406,620201,621996,623789,625581,627370,629158,630944,632728,634512,636294,638077,639856,641634,643409,645182,646953,648722,650489,652253,654015,655774,657532,659286,661040,662791,664539,666286,668029,669769,671506,673239,674970,676697,678421,680140,681853,683562,685266,686965,688658,690348,692031,693709,695382,697051,698716,700377,702037,703693,705348,706997,708642,710283,711918,713551,715177,716799,718413,720024,721627,723225,724815,726401,727980,729551,731114,732667,734214,735751,737281,738802,740316,741821,743317,744806,746288,747765,749234,750696,752151,753598,755038,756469,757892,759304,760707,762100,763485,764860,766225,767583,768931,770268,771594,772911,774216,775514,776803,778086,779360,780629,781896,783161,784425,785688,786952,788216,789479,790743,792005,793269,794531,795794,797055,798316,799576,800837,802097,803355,804615,805872,807131,808389,809646,810901,812159,813417,814673,815929,817184,818439,819693,820947,822199,823451,824701,825951,827200,828448,829697,830945,832190,833433,834677,835920,837161,838402,839643,840882,842122,843361,844603,845846,847091,848341,849592,850847,852104,853363,854625,855890,857157,858429,859703,860980,862262,863547,864836,866127,867422,868718,870017,871319,872624,873933,875245,876561,877878,879200,880524,881851,883179,884511,885846,887183,888524,889867,891212,892560,893910,895261,896614,897970,899327,900687,902048,903411,904776,906144,907512,908883,910256,911630,913006,914384,915763,917142,918524,919906,921289,922672,924057,925444,926831,928220,929608,930998,932387,933777,935167,936556,937947,939336,940726,942115,943503,944890,946277,947664,949049,950435,951817,953199,954578,955958,957334,958710,960083,961452,962818,964181,965542,966899,968251,969599,970943,972282,973614,974941,976260,977571,978872,980158,981431,982675,983819,984872,985889,986862,987774,988604,989349,990021,990615,991176,991731,992272,992801,993316,993817,994305,994777,995230,995643,996013,996365,996705,997032,997347,997649,997940,998216,998474,998712,998933,999137,999328,999502,999655,999785,999892,999966,999994,999997,999999,1000000]},{"box":[43,602,715,357],"mass":[0,1,2,14,81,218,402,623,877,1157,1457,1777,2116,2473,2851,3246,3657,4083,4523,4977,5443,5922,6412,6913,7423,7952,8522,9129,9764,10426,11114,11823,12549,13289,14045,14814,15598,16397,17211,18034,18868,19716,20572,21437,22312,23196,24090,24992,25902,26819,27744,28675,29613,30557,31507,32462,33422,34387,35357,36335,37317,38306,39298,40293,41292,42294,43300,44308,45320,46335,47355,48377,49401,50428,51457,52489,53523,54558,55595,56633,57671,58710,59750,60791,61833,62875,63917,64960,66005,67048,68093,69138,70183,71230,72275,73321,74366,75413,76458,77503,78548,79591,80635,81678,82734,83803,84886,85980,87083,88193,89313,90444,91584,92732,93887,95051,96222,97402,98587,99778,100976,102178,103388,104606,105832,107063,108300,109542,110792,112047,113305,114570,115842,117118,118400,119687,120983,122284,123593,124907,126226,127549,128878,130213,131553,132898,134249,135605,136966,138332,139704,141078,142459,143843,145233,146626,148024,149426,150832,152242,153658,155080,156505,157935,159368,160804,162244,163685,165131,166578,168028,169480,170935,172392,173851,175313,176776,178241,179707,181174,182642,184112,185582,187053,188526,189997,191470,192943,194417,195892,197369,198845,200322,201796,203269,204744,206218,207693,209166,210639,212113,213587,215061,216532,218005,219476,220948,222419,223890,225361,226834,228309,229783,231260,232737,234217,235697,237179,238665,240155,241648,243145,244644,246144,247649,249156,250665,252176,253690,255206,256725,258245,259767,261296,262835,264385,265943,267511,269089,270675,272269,273873,275486,277110,278741,280379,282026,283680,285345,287018,288699,290386,292081,293781,295488,297200,298918,300643,302373,304108,305844,307587,309336,311092,312852,314618,316389,318163,319942,321722,323507,325293,327083,328875,330671,332470,334273,336084,337898,339717,341539,343364,345191,347021,348853,350687,352523,354361,356203,358048,359897,361748,363604,365460,367319,369181,371043,372910,374778,376650,378523,380398,382273,384149,386028,387908,389791,391675,393562,395447,397334,399220,401107,402996,404884,406773,408661,410552,412440,414330,416220,418113,420008,421901,423796,425691,427589,429491,431398,433308,435222,437144,439069,441000,442932,444871,446813,448759,450708,452661,454620,456581,458548,460518,462493,464470,466451,468434,470420,472410,474403,476398,478395,480395,482397,484403,486412,488423,490436,492451,494467,496484,498503,500525,502549,504576,506603,508631,510661,512692,514725,516759,518794,520830,522869,524907,526945,528986,531026,533070,535114,537160,539205,541251,543297,545343,547389,549433,551480,553525,555571,557616,559661,561705,563749,565794,567838,569881,571924,573967,576008,578049,580087,582126,584162,586198,588233,590265,592299,594329,596360,598387,600412,602436,604458,606479,608495,610511,612522,614532,616538,618542,620541,622538,624533,626525,628514,630498,632481,634457,636430,638401,640368,642333,644293,646250,648201,650149,652090,654028,655960,657886,659808,661725,663639,665544,667446,669338,671225,673105,674978,676845,678705,680559,682405,684243,686073,687896,689710,691515,693312,695101,696882,698653,700415,702168,703914,705648,707373,709088,710793,712495,714191,715883,717571,719254,720933,722607,724276,725942,727603,729261,730913,732561,734203,735841,737474,739100,740723,742342,743958,745569,747180,748785,750387,751984,753577,755168,756755,758339,759919,761495,763064,764628,766186,767738,769283,770820,772351,773872,775388,776900,778412,779921,781428,782935,784439,785940,787436,788932,790422,791910,793395,794876,796356,797831,799303,800770,802233,803691,805147,806597,808043,809484,810921,812354,813782,815206,816624,818038,819445,820849,822247,823637,825023,826401,827773,829139,830503,831866,833225,834584,835940,837298,838655,840014,841371,842729,844086,845444,846800,848155,849510,850863,852217,853570,854924,856277,857629,858979,860326,861671,863013,864354,865691,867027,868359,869690,871018,872342,873664,874980,876294,877604,878908,880207,881502,882792,884076,885356,886631,887901,889164,890419,891668,892911,894146,895375,896596,897812,899018,900215,901404,902588,903766,904934,906089,907235,908368,909487,910597,911694,912779,913852,914921,915988,917056,918124,919191,920258,921324,922390,923454,924517,925578,926638,927699,928759,929819,930876,931933,932988,934044,935098,936151,937204,938255,939304,940353,941401,942447,943493,944537,945580,946620,947658,948697,949733,950768,951802,952835,953864,954890,955912,956930,957946,958959,959971,960978,961983,962984,963982,964974,965960,966943,967918,968886,969846,970798,971742,972681,973612,974533,975446,976349,977242,978126,979000,979864,980717,981558,982388,983204,984009,984803,985582,986351,987106,987849,988580,989297,989999,990689,991365,992026,992673,993304,993918,994515,995093,995652,996189,996701,997191,997657,998095,998504,998883,999230,999534,999779,999938,999996,999997,999999,1000000]},{"box":[69,1055,659,518],"mass":[0,2,3,33,124,301,686,1328,2145,3032,3940,4866,5803,6751,7707,8672,9642,10621,11605,12596,13592,14593,15599,16609,17624,18641,19662,20685,21712,22742,23775,24813,25854,26899,27945,28995,30046,31100,32156,33216,34279,35343,36411,37480,38552,39625,40700,41778,42859,43943,45029,46117,47206,48299,49393,50489,51587,52686,53789,54893,56000,57108,58220,59334,60450,61568,62688,63811,64935,66063,67193,68326,69461,70598,71737,72878,74023,75169,76318,77469,78621,79776,80933,82093,83254,84418,85584,86753,87924,89098,90273,91452,92633,93815,95000,96187,97376,98566,99759,100954,102151,103350,104552,105755,106962,108172,109385,110599,111817,113036,114257,115480,116705,117932,119161,120392,121624,122859,124095,125334,126576,127819,129066,130314,131566,132819,134075,135332,136592,137853,139116,140382,141651,142924,144198,145476,146755,148037,149321,150606,151894,153183,154476,155771,157068,158368,159669,160972,162277,163586,164896,166209,167523,168840,170158,171479,172800,174124,175449,176776,178107,179438,180773,182108,183447,184787,186130,187475,188820,190168,191518,192871,194225,195583,196942,198303,199666,201031,202401,203771,205146,206522,207900,209280,210662,212046,213430,214817,216205,217597,218990,220386,221784,223184,224587,225991,227396,228803,230213,231624,233038,234452,235869,237288,238708,240131,241556,242984,244414,245847,247282,248718,250155,251594,253035,254478,255923,257370,258820,260271,261724,263177,264634,266092,267553,269015,270478,271943,273411,274881,276352,277826,279301,280778,282256,283738,285222,286709,288196,289684,291175,292667,294164,295660,297160,298660,300164,301668,303174,304682,306191,307703,309216,310732,312250,313769,315289,316811,318334,319858,321386,322914,324444,325975,327509,329044,330584,332125,333669,335215,336763,338314,339864,341418,342972,344530,346088,347648,349210,350774,352342,353910,355482,357054,358628,360203,361779,363357,364937,366521,368105,369691,371278,372867,374457,376050,377646,379243,380842,382441,384042,385643,387249,388864,390485,392115,393751,395394,397043,398701,400365,402036,403712,405393,407081,408773,410472,412176,413887,415603,417325,419051,420779,422512,424251,425995,427744,429497,431254,433016,434782,436553,438327,440105,441886,443671,445459,447251,449047,450848,452652,454460,456272,458089,459909,461732,463559,465388,467221,469056,470894,472736,474580,476430,478283,480140,481999,483863,485728,487596,489469,491343,493221,495101,496985,498872,500764,502659,504558,506460,508365,510274,512184,514099,516015,517936,519858,521783,523711,525641,527574,529510,531451,533392,535338,537285,539234,541186,543140,545097,547055,549016,550978,552943,554909,556877,558849,560823,562801,564779,566760,568742,570726,572711,574698,576686,578674,580664,582656,584650,586644,588643,590642,592644,594646,596649,598655,600660,602667,604673,606683,608692,610703,612715,614725,616740,618754,620772,622788,624805,626822,628841,630858,632876,634894,636913,638932,640950,642968,644985,647003,649021,651036,653050,655063,657076,659089,661101,663113,665123,667134,669143,671150,673155,675158,677161,679161,681159,683153,685147,687139,689128,691116,693100,695082,697060,699036,701008,702978,704944,706906,708865,710818,712766,714710,716652,718587,720520,722446,724367,726282,728189,730090,731985,733874,735756,737633,739501,741362,743215,745056,746890,748713,750527,752328,754118,755897,757666,759425,761173,762920,764666,766413,768161,769910,771657,773405,775154,776904,778655,780405,782155,783905,785656,787406,789157,790906,792654,794404,796152,797901,799647,801396,803142,804888,806632,808375,810118,811857,813597,815334,817069,818801,820533,822263,823990,825718,827442,829165,830885,832604,834319,836033,837744,839451,841155,842854,844553,846247,847939,849626,851309,852989,854666,856338,858006,859670,861331,862988,864640,866287,867929,869566,871198,872823,874442,876056,877662,879262,880858,882452,884047,885640,887232,888821,890408,891993,893578,895161,896742,898322,899899,901474,903045,904614,906180,907744,909305,910863,912418,913971,915522,917068,918611,920149,921686,923218,924746,926268,927786,929302,930811,932314,933809,935301,936787,938268,939741,941207,942665,944116,945559,946988,948404,949805,951189,952543,953879,955212,956540,957866,959188,960506,961819,963129,964434,965734,967029,968318,969603,970883,972159,973429,974694,975952,977204,978448,979686,980918,982143,983360,984568,985767,986955,988132,989299,990455,991600,992734,993856,994960,996045,997106,998138,999098,999747,999967,999994,999998,1000000]}],"cat":[{"box":[40,67,415,390]},{"box":[462,73,412,384]},{"box":[40,486,415,390]},{"box":[461,487,409,389]},{"box":[42,911,411,390]},{"box":[461,914,412,390]}],"plate":[{"box":[30,30,787,788]}]};
if(typeof module === "object" && module.exports)module.exports=CakeAtlas;

;
/* 一刀平分 • timing and scoring (no network, DOM or SDK dependency) */
(function(root){
'use strict';
const food = ['鲷鱼烧','牛角包','草莓蛋糕'];
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>(n/10).toFixed(1)+'%';
function portion(curve,x,flip){
  const t=limit(flip?1-x:x,0,1)*(curve.length-1), a=Math.floor(t), b=Math.min(curve.length-1,a+1);
  const p=curve[a]+(curve[b]-curve[a])*(t-a);
  return Math.round((flip?1e6-p:p)/1000);
}
class Bakery{
  constructor(atlas,saved=null){
    this.atlas=atlas;this.start(0);
    if(!saved||saved.v!==2||!Number.isInteger(saved.games)||saved.games<0||
       !Number.isInteger(saved.round)||saved.round<0||saved.round>2||
       !['aim','result','receipt'].includes(saved.mode)||!Number.isFinite(saved.ms)||saved.ms<0)return;
    const complete=saved.round+(saved.mode==='aim'?0:1);
    const legal=c=>c&&Number.isFinite(c.x)&&c.x>=0&&c.x<=1;
    const list=(c,n)=>Array.isArray(c)&&c.length===n&&c.every(legal);
    const lens=saved.cuts?.length;
    if(!list(saved.cuts,lens)||lens>3||lens<complete||lens>saved.round+1||
       (saved.mode==='receipt'&&saved.round!==2)||!list(saved.first,lens)||
       !(saved.peer===null||list(saved.peer,3))||!Number.isInteger(saved.count)||saved.count<lens||
       (lens>saved.round&&!legal(saved.last)))return;
    this.start(saved.games);this.round=saved.round;this.mode=saved.mode;this.count=saved.count;
    const unpack=(c,i)=>this.measure(i,c.x,!!c.reverse);
    this.cuts=saved.cuts.map(unpack);this.first=saved.first.map(unpack);
    this.peer=saved.peer?.map(unpack)||null;this.ms=saved.ms;
    if(lens>this.round)this.last=unpack(saved.last,this.round);
    this.improved=!!saved.improved;
  }
  start(n){
    this.games=n;this.round=0;this.ms=0;this.cuts=[];this.mode='aim';this.first=[];
    this.last=null;this.peer=null;this.count=0;this.improved=false
  }
  snapshot(){
    const f=c=>c?{x:c.x,reverse:c.reverse}:null;
    return {v:2,games:this.games,round:this.round,mode:this.mode,ms:this.ms,cuts:this.cuts.map(f),
      first:this.first.map(f),last:f(this.last),peer:this.peer?this.peer.map(f):null,count:this.count,improved:this.improved}
  }
  flip(i){return ((this.games >> (i%2))&1)===1}
  measure(i,x,reverse=false){
    const left=portion(this.atlas.food[i].mass,x,this.flip(i));
    return {left,right:1000-left,diff:Math.abs(1000-2*left),x,reverse}
  }
  get phase(){return (this.ms/[1710,1430,1210][this.round]+[0.12,1.10,.035][this.round]+this.games*.177)%2}
  get marker(){
    const t=1-Math.abs(1-this.phase);
    return .06+.88*(t+[.75,.65,.58][this.round]*Math.sin(t*2*Math.PI)/(2*Math.PI))
  }
  get ready(){return this.mode==='aim'||this.ms>=330}
  get current(){return this.last}
  get best(){return this.cuts[this.round]}
  get wins(){return this.peer?this.first.reduce((s,c,i)=>s+Number(c.diff<this.peer[i].diff),0):0}
  get losses(){return this.peer?this.first.reduce((s,c,i)=>s+Number(c.diff>this.peer[i].diff),0):0}
  get guide(){
    if(!this.last)return '';
    const c=this.last;
    if(!this.peer&&c.diff===0)return '正好各一半！';
    if(!this.peer&&c.diff<=10)return '差距不超过 1%！';
    const right=c.left<500,early=c.reverse?!right:right;
    if(this.peer)return this.peer[this.round].diff===c.diff?'这份打平':this.peer[this.round].diff>c.diff?'这份你赢了':'这份对方赢了';
    return (early?'早了':'晚了')+' · 往'+(right?'右':'左')+(c.diff>180?'挪':'一点')
  }
  get alt(){if(this.level===2||(this.level===1&&this.recut===this.round))return '';return this.mode==='receipt'?'':(this.mode==='result'&&!this.peer&&this.current.diff>0?'重切这份':'')}
  get avg(){return Math.round(this.cuts.reduce((s,c)=>s+c.diff,0)/Math.max(1,this.cuts.length))}
  get award(){
    if(this.peer)return this.wins===this.losses?'打平了！':this.wins>this.losses?'后手赢了':'先手赢了';
    if(this.avg<=12) return '端水大师';
    if(this.avg<=43) return '金牌分餐师';
    if(this.avg<=100) return '分得挺匀';
    const d=this.cuts.reduce((v,c)=>v+c.left-500,0);
    if(Math.abs(d)<100) return '左右为难';
    return d>0?'偏爱小橘':'偏爱小黑';
  }
  get cta(){return this.mode==='aim'?'点一下，切！':this.mode==='receipt'?'查看得分':this.round===2?(this.peer?'看胜负':'看分餐单'):'下一份'}
  get heading(){
    if(this.mode==='receipt')return this.award;
    if(this.mode==='result')return this.current.diff?'差了'+fmt(this.current.diff):'完美平分！';
    if(this.peer)return '换你来切';
    return this.last?'再试一刀':'一刀平分';
  }
  get sub(){
    if(this.mode==='receipt')return this.peer?'先手 '+this.losses+' ∶ '+this.wins+' 后手  ·  逐份比差距':this.count+' 刀 · 每份最佳平均差 '+fmt(this.avg);
    if(this.mode==='result'){
      const {left,right,diff}=this.current;
      const cat=left<right?'小橘':'小黑';
      if(this.peer)return this.guide+' · 对手差 '+fmt(this.peer[this.round].diff);
      if(this.improved)return '刷新纪录 · '+(diff<=10?'两只都满意':'比上次更均匀');
      if(this.best.diff<this.current.diff)return '已保留最佳 · 差 '+fmt(this.best.diff);
      if(diff<=10)return '两只猫同时打起了呼噜';
      if(diff<50)return cat+'正在数碎屑';
      if(diff<160)return cat+'要求重称';
      if(diff<400)return cat+'正盯着你的手';
      if(diff<730)return cat+'准备分家';
      return cat+'只分到了香味';
    }
    if(this.peer)return food[this.round]+' · 对方首刀差 '+fmt(this.peer[this.round].diff);
    if(this.last)return '上刀差 '+fmt(this.last.diff)+' · '+(this.last.left<500?'往右切':'往左切');
    return ['能切出两个 50% 吗？','第 2 份 · 牛角包','最后一份 · 草莓蛋糕'][this.round]
  }
  get label(){
    const basic=this.heading+'，'+this.sub+(this.sub.endsWith('？')?'':'。');
    if(this.mode==='aim')return basic+'红线移动时，轻点平分'+food[this.round]+'。';
    return basic+(this.mode==='result'?[this.current]:this.cuts).map(c=>'橘猫 '+fmt(c.left)+'，黑猫 '+fmt(c.right)).join('。');
  }
  advance(dt){if(Number.isFinite(dt)&&dt>0)this.ms+=dt}
  alternate(){
    if(!this.alt||!this.ready)return false;
    if(this.mode==='receipt'){
      const peer=this.first.slice();this.start(this.games);this.peer=peer;
    }else{this.recut=this.round;this.mode='aim';this.ms=0;this.improved=false}
    return true;
  }
  tap(at=this.marker,reverse=this.phase>1){
    if(this.mode==='aim'){
      const hit=this.measure(this.round,limit(at,0,1),reverse);
      this.count++;
      this.improved=!!this.best&&hit.diff<this.best.diff;
      if(!this.best||this.improved)this.cuts[this.round]=hit;
      if(!this.first[this.round])this.first.push(hit);
      this.last=hit;this.mode='result';
    }else if(this.mode==='result'){
      if(!this.ready)return false;
      if(this.round===2)this.mode='receipt';
      else {this.round++;this.mode='aim';this.last=null;this.improved=false}
    }else{
      if(!this.ready)return false;
      this.start(this.games+1)
    }
    this.ms=0;return true
  }
}
const api={Bakery,fmt,portion,limit,food};
if(typeof module==='object' && module.exports)module.exports=api;else root.BakeryGame=api
})(typeof window!=='undefined'?window:globalThis);

;
/* Single-canvas renderer. Game units use an independent 480 × 960 stage. */
(function(root){
'use strict';
const {fmt,limit} = (typeof module==='object' && module.exports)?require('./game.js'):root.BakeryGame;
const ink='#432016',paper='#fff5df',orange='#ef7d00',red='#e64029',tau=Math.PI*2;
const ease=u=>1-Math.pow(1-limit(u,0,1),3);
function layout(w,h,inset={}){
 const x0=inset.left||0,x1=w-(inset.right||0),y0=inset.top||0,y1=h-(inset.bottom||0);
 const k=Math.min((x1-x0)/480,(y1-y0)/960);
 return {x:(x0+x1-480*k)/2,y:(y0+y1-960*k)/2,k};
}
function draw(c,a,atlas,g,stage,settings={}){
 const {x,y,k}=stage,quiet=!!settings.quiet;
 const progress=g.ms, result=g.mode==='result',receipt=g.mode==='receipt', index=g.round;
 const t=quiet?0:progress/1000, pop=quiet?1:ease(progress/330);
 const split=result?pop:0,food=atlas.food[index].box;
 const ox=240,oy=591, current=g.current;
 const dot=(x,y,r,fill,stroke,w=2)=>{
   c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=fill;c.fill();
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 };
 function type(s,x,y,size,color=ink,bold=1.7,max=440,family='"Arial Rounded MT Bold","Arial","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'){
   c.save();c.font='700 '+size+'px '+family;c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.lineWidth=bold;
   if(bold)c.strokeText(s,x,y,max);c.fillText(s,x,y,max);c.restore()
 }
 function line(points,color,width,fill=false){
   c.beginPath();for(let i=0;i<points.length;i+=2)if(i===0)c.moveTo(points[i],points[i+1]);else c.lineTo(points[i],points[i+1]);
   if(fill){c.closePath();c.fillStyle=color;c.fill()}
   else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function capsule(x,y,w,h,r,fill,border,width=3){
   c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();
   if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
 }
 function glint(x,y,r){
   c.save();c.translate(x,y);c.scale(r,r*1.26);c.beginPath();c.moveTo(0,-1);
   c.quadraticCurveTo(.13,-.14,1,0);c.quadraticCurveTo(.13,.14,0,1);c.quadraticCurveTo(-.13,.14,-1,0);c.quadraticCurveTo(-.13,-.14,0,-1);c.closePath();
   c.lineWidth=.18;c.fillStyle='#ffbd19';c.fill();c.strokeStyle='#82300a';c.stroke();
   dot(0,0,.21,'#fff9c5');c.restore()
 }
 function accents(cx,y,d){
   for(const dir of [-1,1]){
     c.save();c.translate(cx+dir*d,y);c.scale(dir,1);
     for(let j=-1;j<=1;j++)line([1,j*10,19-Math.abs(j)*4,j*22],orange,7.3);
     c.restore()
   }
 }
 function caption(){
   let s=g.heading;
   c.save(); c.translate(240,72);
   if((result||receipt)&&pop<1){const v=1+.075*Math.sin(pop*Math.PI);c.scale(v,v)}
   const numerals=result&&current.diff!==0;
   const size=numerals?60:(s.length>4?55:69);
   const family='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
   c.font='700 '+size+'px '+family;
   const natural=c.measureText(s).width, mw=Math.min(333,natural+(s.length-1)*4);
   accents(0,0,mw/2+19);
   if(!numerals){
     let step=size+5;
     Array.from(s).forEach((char,i)=>{
       c.save();c.translate((i-(s.length-1)/2)*step,[1,-1.7,-1,1.5,0][i]);c.rotate([-.059,-.027,.02,.058,.01][i]);
       type(char,0,0,size,ink,s==='一刀平分'?4.2:1.6,step,family);c.restore()
     })
   }else type(s,0,0,size,ink,1.8,333);
   c.restore();
   type(g.sub,240,136,g.sub.length>14?22:25,ink,.7,406);
   for(let i=0;i<3;i++){
     const x=240+(i-1)*28;
     if(g.cuts[i]?.diff<=10)glint(x,177,9);
     else dot(x,177,6.8,i<=index?ink:paper,ink,2.2)
   }
 }
 function head(n){
   let dir=n?1:-1, mood=0;
   if(result && (quiet||progress>95))mood=current.diff<=10||(n?current.right:current.left)>500?1:2;
   if(receipt)mood=1;
   const b=atlas.cat[mood*2+n].box, w=receipt?169:190,h=w*b[3]/b[2];
   const wobble=result||receipt?0:(g.marker-.5)*.105;
   const bounce=quiet?0:result?(mood===1?-17:6)*Math.sin(pop*Math.PI):3*Math.cos(t*2.7+n);
   c.save();
   c.translate(240+dir*(receipt?87:98), (receipt?365:410)+bounce);
   c.rotate((receipt?dir*.045:dir*.113)+wobble);
   c.drawImage(a.cat,...b,-w/2,-h,w,h);
   c.restore();
   if(mood===2){
     const xx=n?433:46, yy=229+1.7*Math.sin(t*3);
     c.save();c.translate(xx,yy);c.scale(dir,1);
     c.beginPath();c.moveTo(-7,19);c.lineTo(-1,8);c.bezierCurveTo(-24,5,-13,-17,-2,-11);
     c.bezierCurveTo(4,-27,24,-15,19,-6);c.bezierCurveTo(35,-1,18,16,11,7);c.closePath();
     c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.restore()
   }else{
     glint(n?385:95,(receipt?204:219)+2*Math.sin(t*2.4),9+1.8*Math.cos(t*4+n));
     glint(n?451:28,304,7+1.5*Math.sin(t*3+n))
   }
 }
 function speech(x,value,d){
   const sc=quiet?1:ease((progress-88)/225);
   if(sc<=0)return;
   c.save();c.translate(x,423);c.scale(sc,sc);
   capsule(-74,-31,148,62,31,paper,ink,3.8);
   c.beginPath();c.moveTo(-d*26,28.2);c.quadraticCurveTo(-d*21,40,-d*7,44);
   c.lineTo(-d*10,28.2);c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
   type(fmt(value),0,1,34,ink,1.5,128);c.restore()
 }
 function aimLine(bx,bh){
   c.save(); let r=222, span=Math.min(153,Math.sqrt(Math.max(0,(r-34)**2-(bx-240)**2))-15);
   let top=oy-span,bot=oy+span;
   c.lineCap='round';c.setLineDash([13,9]);
   line([bx,top,bx,bot],'#fffdf7',8.4);line([bx,top,bx,bot],'#eb201c',5.1);c.setLineDash([]);
   for(const d of [-1,1]){
     let j=oy+d*(span+6+1.8*Math.sin(t*6));
     const p=[bx,j,bx-10,j+14*d,bx+10,j+14*d,bx,j];
     line(p,'#fffff1',4.5);line(p,'#e4221b',0,true);
   }
   c.restore()
 }
 function dish(){
   const [sx,sy,sw,sh]=food;
   const w=[367,355,302][index], h=w*sh/sw;
   const cut=result?current.x:g.marker;
   const cx=ox-w/2+cut*w,cy=oy+(index===2?2:0);
   c.save();
   if(!quiet&&!result && index && progress<330)c.translate(0,13*(1-pop));
   for(const d of (result?[-1,1]:[0])){
     c.save();
     c.translate(d*split*11,split*9-5*Math.sin(split*Math.PI));
     c.translate(cx,cy);c.rotate(split*d*.042);c.translate(-cx,-cy);
     if(d){
       c.beginPath();c.rect(d<0?cx-500:cx,cy-300,500,600);c.clip();
     }
     c.translate(ox,cy);if(g.flip(index))c.scale(-1,1);
     c.drawImage(a.food,sx,sy,sw,sh,-w/2,-h/2,w,h);
     c.restore()
   }
   if(!result){
     if(current) {
       const prev=ox+(current.x-.5)*w;
       c.save();c.setLineDash([5,7]);line([prev,oy-h/2-10,prev,oy+h/2+10],'#fff6dd',6);
       line([prev,oy-h/2-10,prev,oy+h/2+10],'#307d72',3.1);c.restore();
       capsule(prev-36,oy+h/2+12,72,32,15,'#247367','#12463c',1.8);
       type('上刀',prev,oy+h/2+27,19,paper,.75,60);
     }
     aimLine(cx,h)
   }
   else if(!quiet&&progress<560){
     const u=progress/560;c.globalAlpha=1-u;
     for(let i=0;i<14;i++){
       let v=(i%2?1:-1)*(20+i*4);
       let yy=cy+((i*23)%71)-29-(80+(i%4)*52)*u+310*u*u;
       dot(cx+v*u,yy,2.8+(i%3),i%3?'#f5aa2c':'#fff1ac','#ae580d',.9)
     }
     c.globalAlpha=1;
     if(progress<105){c.globalAlpha=1-progress/105;line([cx,cy-h/2-14,cx,cy+h/2+14],'#fff8d8',10);c.globalAlpha=1}
   }
   c.restore()
 }
 function ticket(){
   c.save();c.translate(0,(1-pop)*27);
   const l=42,r=438,top=362,bottom=801;
   function edge(x,y,dx,dy,n){
     const nx=dy/n,ny=-dx/n;
     for(let i=0;i<n;i++){
       let x0=x+dx*i/n,y0=y+dy*i/n;
       c.quadraticCurveTo(x0+dx/2/n+nx*.58,y0+dy/2/n+ny*.58,x0+dx/n,y0+dy/n)
     }
   }
   for(let z=1;z>=0;z--){
     c.save();c.translate(0,z*8);c.beginPath(); c.moveTo(l,top);edge(l,top,r-l,0,12);edge(r,top,0,bottom-top,14);
     edge(r,bottom,l-r,0,12);edge(l,bottom,0,top-bottom,14);c.closePath(); c.fillStyle=z?'#c38a52':paper;c.fill();
     if(!z){c.strokeStyle='#733608';c.lineWidth=3.5;c.stroke()}
     c.restore()
   }
   if(!g.peer)type('平分成绩单',240,407,33,ink,.8);
   else{type('先手',235,408,26,ink,.6);type('后手',365,408,26,ink,.6);type('差距',114,408,24,ink,.6)}
   if(!g.peer)for(const d of [1,-1]){
     c.save();c.translate(240+d*120,407);c.scale(d,1);c.rotate(-.6);
     line([-13,1,23,1],'#aa5712',2.8);
     for(let j=0;j<3;j++)for(let sign of [-1,1]){
       c.beginPath();c.ellipse(j*10-2,sign*6,7,3.5,sign*.94,0,tau);c.fillStyle='#c77d20';c.fill()
     }
     c.restore()
   }
   const best=Math.min(...g.cuts.map(s=>s.diff));
   for(let i=0;i<3;i++){
     const row=g.cuts[i],Y=445+i*116;
     c.setLineDash([7,7]);line([59,Y,421,Y],'#b2774f',2.3);c.setLineDash([]);
     const b=atlas.food[i].box,h=Math.min(82,110*b[3]/b[2]),w=h*b[2]/b[3];
     c.drawImage(a.food,...b,122-w/2,Y+58-h/2,w,h);
     if(g.peer){
       const opponent=g.peer[i].diff;
       type(fmt(opponent),235,Y+59,27,opponent<row.diff?'#b82c0d':ink,1,104);
       type('∶',300,Y+58,22,ink,.7,16);
       type(fmt(row.diff),365,Y+59,27,row.diff<opponent?'#b82c0d':ink,1,101);
       continue
     }
     const color=row.diff===best?'#bc381e':ink;
     type(fmt(row.left),239,Y+59,27,color,1.1,101);
     type('∶',302,Y+56,25,color,1.1,20);
     type(fmt(row.right),365,Y+59,27,color,1.1,101);
     if(row.diff===best)glint(71,Y+24,8)
   }
   c.restore()
 }
 function hint(){
   if(!result)return;
   const reveal=quiet?1:ease((progress-175)/225);if(!reveal)return;
   c.save();c.globalAlpha=reveal;
   const win=current.diff<=10, text=g.peer?'每份只切一次':g.guide;
   const wd=Math.max(165,text.length*22+30);
   const color=win?'#146455':ink;
   capsule(240-wd/2,748,wd,42,21,win?'#fff0a8':paper,color,2.4);
   type(text,240,768,21,color,.65,wd-16);
   c.restore();
   if(!quiet&&progress<1210&&(win||g.improved)){
     const v=limit((progress-80)/1130,0,1);
     c.save();c.globalAlpha=Math.sin(Math.PI*v);
     for(let i=0;i<(win?14:7);i++){
       const r=(i+1)*2.4,px=240+Math.cos(r)*(103+111*v),py=539+Math.sin(r)*(61+86*v)-v*116;
       glint(px,py,(i%3)*2+7)
     }
     c.restore()
   }
 }
 function button(){
   const lift=quiet||result||receipt?0:Math.sin(t*3.4)*1.6;
   function item(cx,w,primary,txt,key){
     const dep=settings.press===key?6:0;
     c.save();c.translate(cx,883+lift);
     capsule(-w/2,-39,w,85,42,primary?'#aa3621':'#cf9f65',ink,4);
     c.translate(0,dep);
     capsule(-w/2,-48,w,84,42,primary?red:paper,ink,4);
     c.beginPath();c.moveTo(-w/2+20,-24);c.quadraticCurveTo(-w/2+31,-39,-w/2+47,-39);c.lineTo(w/2-44,-39);
     c.strokeStyle=primary?'#ff8262':'#ffffff';c.lineWidth=3.5;c.stroke();
     type(txt,0,-7,w<220?30:41,primary?'#fff4d9':ink,w<220?.9:1.25,w-30);
     c.restore()
   }
   if(g.alt){
     item(141,179,false,g.alt,'alt');item(339,179,true,g.cta,'main')
   }else item(240,332,true,g.cta,'main');
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.translate(x,y);c.scale(k,k);
 caption();
 if(receipt){
   ticket();head(0);head(1)
 }else{
   const b=atlas.plate[0].box;
   c.save();c.globalAlpha=.26;c.drawImage(a.plate,...b,16,379,448,448);c.restore();
   c.drawImage(a.plate,...b,16,367,448,448);
   head(0);head(1);dish();
   if(result){hint();speech(121,current.left,-1);speech(359,current.right,1)}
 }
 if(!g.ready)c.globalAlpha=.3+.69*limit(progress/330,0,1);
 button();c.restore()
}
function cloth(c,art,w,h,k){
 const s=Math.max(190,Math.round(405*k)); 
 c.fillStyle='#fff1c9';c.fillRect(0,0,w,h);
 for(let py=0;py<h;py+=s)for(let px=0;px<w;px+=s)c.drawImage(art.cloth,px,py,s,s)
}
const api={layout,draw,cloth};
if(typeof module==='object' && module.exports)module.exports=api;else root.BakeryPaint=api;
})(typeof window!=='undefined'?window:globalThis);

;
globalThis.Arcade.half=api=>{
 const game=new BakeryGame.Bakery(CakeAtlas),stage=BakeryPaint.layout(420,748);
 game.start(Math.floor(api.rng()*4));game.level=api.stage||0;
 let mark=game.marker,rev=game.phase>1;
 return {step(dt){game.advance(dt*1000*(game.mode==='aim'?[1,1.22,1.37][game.level]:1))},draw(c){
   BakeryPaint.cloth(c,api.art,420,748,stage.k);
   BakeryPaint.draw(c,api.art,CakeAtlas,game,stage,{});
   mark=game.marker;rev=game.phase>1
 },down(x,y){
    if(!game.ready)return;
    const u=(x-stage.x)/stage.k,v=(y-stage.y)/stage.k;
    const button=v>=815&&v<949&&u>=24&&u<=456;
    if(game.mode==='aim'){
     if(!button&&Math.hypot(u-240,v-591)>234)return;
     api.start();game.tap(mark,rev);api.buzz(13);
     api.sound(game.current.diff<=10?'perfect':game.current.diff<100?'go':'pop')
    }else if(button){
      if(game.alt&&u<240){game.alternate();api.sound('tick')}
      else if(game.mode==='receipt'){
        api.finish({score:1000-game.avg,title:game.award,detail:'三份最佳平均相差 '+(game.avg/10).toFixed(1)+'% · 共切了 '+game.count+' 刀'})
      }else{game.tap();api.sound(game.mode==='receipt'?'win':'go')}
    }
 },key(k,on){if(on&&[' ','Enter'].includes(k))this.down(290,690)},status(){return game.label}}
}

})();