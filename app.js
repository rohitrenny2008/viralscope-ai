const { useMemo, useState } = React;
const { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } = Recharts;

const icons = {
  dashboard:'▦', analytics:'⌁', trending:'↗', predict:'◎', revenue:'$', analyzer:'✦'
};

const nicheRpmBenchmarks = [
  {niche:'Education & Science',median:10.22,low:2.31,high:19.50},
  {niche:'Transport',median:5.69,low:3.17,high:9.81},
  {niche:'Lifestyle',median:2.98,low:1.77,high:5.24},
  {niche:'News & Politics',median:2.60,low:1.79,high:3.62},
  {niche:'Entertainment',median:2.43,low:.88,high:5.02},
  {niche:'Crafting & Handmade',median:2.39,low:1,high:3.90},
  {niche:'Gadgets & Tech',median:2.33,low:.70,high:3.71},
  {niche:'Music',median:2.28,low:1.35,high:4.16},
  {niche:'Food & Cooking',median:2.25,low:1.50,high:3.11},
  {niche:'Gaming',median:2.05,low:.70,high:3.62},
  {niche:'Business & Finance',median:2.01,low:.73,high:5.17},
  {niche:'Health & Sport',median:1.23,low:.72,high:1.53},
  {niche:'Kids & Teens',median:.33,low:.16,high:.88}
];

const youtubeNicheGrowthMonthly = {
  'Tech & AI':.017,'Gaming & Esports':.015,'Beauty & Skincare':.004,'Fitness & Wellness':0,
  'Personal Finance':.004,'Food & Cooking':.018,'Travel':.015,'Education':.015,
  'Music':.004,'Movies & TV':.015,'Dance & Choreography':.015,'Fashion':.004,'Comedy':.022,'Home & DIY':.022,'Parenting':.015,
  'Sports':.043,'Business & Entrepreneurship':.011,'Lifestyle':.015,'Photography':.015,
  'Automotive':.015,'Books & Reading':.015,'Pets':.035
};

function format(n) {
  return new Intl.NumberFormat('en-US',{notation:n>=100000?'compact':'standard',maximumFractionDigits:1}).format(n);
}

function inferContentNiche(text){
  const groups=[
    ['Tech & AI',['technology','tech','artificial intelligence','ai','gadget','software','coding','programming','computer','robot','app']],
    ['Gaming & Esports',['gameplay','gaming','video game','gta','fortnite','minecraft','roblox','esports','playstation','xbox','ps5','nintendo']],
    ['Beauty & Skincare',['skincare','skin care','makeup','beauty','cream','moisturizer','lotion','serum','cosmetic','haircare']],
    ['Fitness & Wellness',['workout','fitness','gym','exercise','wellness','training','health','yoga']],
    ['Personal Finance',['personal finance','budget','investing','finance','saving money','stocks','debt','money']],
    ['Food & Cooking',['recipe','cooking','cook','food','baking','bake','meal','kitchen','restaurant','ingredient','pasta','sauce','dish']],
    ['Travel',['travel','trip','vacation','itinerary','hotel','destination','flight','tourism']],
    ['Education',['lesson','tutorial','explain','history','science','learn','study','school','teaching']],
    ['Music',['song','music','guitar','piano','singing','cover','band','instrument']],
    ['Movies & TV',['movie','film','cinema','tv show','television','actor','actress','series','episode']],
    ['Dance & Choreography',['dance','dancing','choreography','choreographer']],
    ['Fashion',['fashion','outfit','clothes','clothing','style','wardrobe','dress']],
    ['Comedy',['comedy','funny','joke','skit','prank','humor','standup']],
    ['Home & DIY',['diy','craft','woodworking','home repair','renovation','handmade','decor','furniture']],
    ['Parenting',['parenting','parent','baby','toddler','childcare','mom life','dad life']],
    ['Sports',['sports','soccer','football','basketball','baseball','tennis','cricket','match','athlete']],
    ['Business & Entrepreneurship',['business','entrepreneur','startup','marketing','company','small business','sales']],
    ['Lifestyle',['lifestyle','daily routine','routine','day in my life','vlog']],
    ['Photography',['photography','photographer','camera','photo','portrait','lens']],
    ['Automotive',['automotive','car','cars','vehicle','truck','motorcycle','motorbike','engine','driving']],
    
['Books & Reading',[
  'book','books','reading','novel','author','literature','book review',
  'wimpy kid','diary of a wimpy kid','greg heffley','jeff kinney',
  'harry potter','j k rowling','hermione','hogwarts',
  'percy jackson','rick riordan',
  'the hunger games','suzanne collins',
  'twilight','stephenie meyer',
  'the lord of the rings','j r r tolkien',
  'the hobbit','game of thrones','george r r martin',
  'diary of a wimpy kid','dork diaries','dog man',
  'charlie and the chocolate factory','roald dahl',
  'matilda','the fault in our stars','john green',
  'it ends with us','colleen hoover',
  'atomic habits','james clear',
  'rich dad poor dad','robert kiyosaki',
  'think and grow rich','the alchemist','paulo coelho',
  'self help books','fiction','nonfiction','fantasy',
  'mystery novel','romance novel','thriller',
  'comic book','graphic novel','manga','booktok',
  'book haul','reading challenge','book recommendations',
  'book series','book summary'
]]
,
    ['Pets',['pets','pet','dog','dogs','cat','cats','puppy','kitten','animal']]
  ];
  const value=text.toLowerCase();
  const matches=groups.map(([niche,words])=>({niche,score:words.reduce((score,word)=>score+(new RegExp(`\\b${word}\\b`,'i').test(value)?1:0),0)}));
  const best=matches.sort((a,b)=>b.score-a.score)[0];
  return best?.score ? best.niche : 'General';
}

function createDemoAnalysis(text,platform,frequency){
  const niche=inferContentNiche(text);
  const topic=text.trim().split(/[\n.!?]/)[0].slice(0,64) || 'your content';
  const gaming=niche==='Gaming & Esports';
  const tagWords=(text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(word=>word.length>2).slice(0,2);
  const topicTags=tagWords.map(word=>`#${word}`);
  const nicheTag=niche==='General'?'#creator':`#${niche.replace(/[^a-z0-9]/gi,'')}`;
  return {
    detectedNiche:niche,
    demo:true,
    titles:gaming
      ? [`${topic}: Best Gameplay Moments`,`Can You Beat This ${topic} Challenge?`,`What Happened in This ${topic} Run?`]
      : [`${topic}: A ${niche} Idea Worth Sharing`,`What to Know About ${topic}`,`One Useful ${niche} Takeaway from ${topic}`],
    hooks:gaming
      ? ['Open on the most exciting gameplay moment, then reveal how you got there.','Show the challenge and the result without a long intro.','Ask viewers what they would try next in the game.']
      : ['Lead with the clearest result or most useful detail.','Open with a question the intended audience would ask.','Show one concrete example before explaining the takeaway.'],
    caption:`${topic} — share the most useful or entertaining moment first, then invite viewers to respond.`,
    hashtags:[...new Set([...topicTags,nicheTag,'#creatortips','#shorts'])].slice(0,5),
    thumbnail:gaming?'Use a clear gameplay frame, a visible focal point, and a few readable words.':'Use one clear focal point, strong contrast, and a few readable words.',
    structure:gaming?'Cold open gameplay moment → quick setup → challenge or payoff → one question for viewers.':'Opening → main idea → one example → takeaway → one clear call to action.',
    posting:`For ${platform}, test a consistent schedule around your audience's active hours. Your current plan is ${frequency} uploads per week.`
  };
}

function BrandMark(){
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M20 7v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="20" cy="5.5" r="2" fill="currentColor"/><rect x="9.5" y="12" width="21" height="19" rx="7" stroke="currentColor" strokeWidth="1.8"/><path d="M6.5 19v5M33.5 19v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="16" cy="20" r="1.7" fill="currentColor"/><circle cx="24" cy="20" r="1.7" fill="currentColor"/><path d="M16 25c1.2 1.3 2.5 2 4 2s2.8-.7 4-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></span>;
}

function App(){
  const [entered,setEntered] = useState(false);
  const [mobileNav,setMobileNav] = useState(false);
  const [active,setActive] = useState('Dashboard');
  const [metrics,setMetrics] = useState({platform:'YouTube',niche:'Tech & AI',followers:125000,views:42000,monthlyViews:1260000,engagement:4.8,frequency:3,rpm:2.33,revenue:2935.8,target:25,timeframe:30});
  const [rpm,setRpm]=useState(2.33);
  const [revViews,setRevViews]=useState(1260000);
  const [analyzed,setAnalyzed]=useState(false);
  const [content,setContent]=useState('');
  const [analysis,setAnalysis]=useState(null);
  const [analyzing,setAnalyzing]=useState(false);
  const [analysisError,setAnalysisError]=useState('');

  const growth = useMemo(()=>{
    const platformFactor={'YouTube':.95,'Instagram':1.08,'Facebook':.82,'Facebook Live':.84,'TikTok':1.16,'X (Twitter)':1,'Twitch':1.04,'Kick':1.05,'Rumble':.9}[metrics.platform] ?? 1;
    const engagementFactor=1+(metrics.engagement-3)*.055;
    const frequencyFactor=.75+metrics.frequency*.09;
    if(metrics.platform==='YouTube'){
      const monthlyRate=(youtubeNicheGrowthMonthly[metrics.niche] ?? .015)*engagementFactor*frequencyFactor;
      return Math.pow(1+monthlyRate,metrics.timeframe/30)-1;
    }
    const base=(metrics.timeframe===7?.055:metrics.timeframe===30?.18:.43)*platformFactor*engagementFactor*frequencyFactor;
    return Math.max(.02,base);
  },[metrics]);

  const nav=['Dashboard','Analytics','Trending Ideas','Growth Predictor','Revenue Calculator','Content Analyzer'];
  const nicheOptions=['Tech & AI','Gaming & Esports','Beauty & Skincare','Fitness & Wellness','Personal Finance','Food & Cooking','Travel','Education','Music','Movies & TV','Dance & Choreography','Fashion','Comedy','Home & DIY','Parenting','Sports','Business & Entrepreneurship','Lifestyle','Photography','Automotive','Books & Reading','Pets'];
  const nicheBenchmarkMap={'Tech & AI':'Gadgets & Tech','Gaming & Esports':'Gaming','Beauty & Skincare':'Lifestyle','Fitness & Wellness':'Health & Sport','Personal Finance':'Business & Finance','Food & Cooking':'Food & Cooking','Travel':'Lifestyle','Education':'Education & Science','Music':'Music','Movies & TV':'Entertainment','Dance & Choreography':'Entertainment','Fashion':'Lifestyle','Comedy':'Entertainment','Home & DIY':'Crafting & Handmade','Parenting':'Lifestyle','Sports':'Health & Sport','Business & Entrepreneurship':'Business & Finance','Lifestyle':'Lifestyle','Photography':'Gadgets & Tech','Automotive':'Transport','Books & Reading':'Education & Science','Pets':'Lifestyle'};

  function update(k,v){setMetrics(m=>({...m,[k]:v}));}
  function updateRpm(value){setRpm(value);setMetrics(m=>({...m,rpm:value}));}
  function updateNiche(value){
    update('niche',value);
    if(metrics.platform==='YouTube'){
      const benchmarkName=nicheBenchmarkMap[value];
      const benchmark=nicheRpmBenchmarks.find(item=>item.niche===benchmarkName);
      if(benchmark) updateRpm(benchmark.median);
    }
  }
  function analyze(){setAnalyzed(true);setActive('Dashboard');window.scrollTo({top:0,behavior:'smooth'});}

  async function analyzeContent(){
    if(!content.trim() || analyzing) return;
    setAnalyzing(true);
    setAnalysisError('');
    setAnalysis(null);
    const detectedNiche=inferContentNiche(content);
    if(detectedNiche!=='General'){
      updateNiche(detectedNiche);
    }
    try{
      const response=await fetch('/api/analyze',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({content:content.trim(),platform:metrics.platform})
      });
      const responseText=await response.text();
      let result;
      try{
        result=JSON.parse(responseText);
      }catch{
        throw new Error(response.status===404 || response.status===405
          ? 'The static server cannot run the analyzer API. Stop Live Server, run "npm.cmd run dev", then open the Wrangler URL shown in the terminal.'
          : `Analyzer returned an unexpected response (HTTP ${response.status}).`);
      }
      if(!response.ok) throw new Error(result.error || 'Analysis failed.');
      setAnalysis({...result,detectedNiche});
    }catch{
      setAnalysis(createDemoAnalysis(content,metrics.platform,metrics.frequency));
    }finally{
      setAnalyzing(false);
    }
  }


  const projectedFollowers=Math.round(metrics.followers*(1+growth));
  const projectedViews=Math.round(metrics.monthlyViews*(1+growth));
  const projectedRevenue=projectedViews/1000*rpm;
  const trajectoryData=Array.from({length:7},(_,index)=>{
    const progress=index/6;
    const day=Math.round(metrics.timeframe*progress);
    return {day:index===0?'Start':`${day}d`,views:Math.round(metrics.monthlyViews*(1+growth*progress)),followers:Math.round(metrics.followers*(1+growth*progress))};
  });
  const growthScenarioData=[7,30,90].map(days=>{
    const expected=metrics.monthlyViews*(Math.pow(1+growth,days/metrics.timeframe)-1);
    return {name:`${days}d`,conservative:expected*.55,expected,optimistic:expected*1.55};
  });
  const selectedNicheBenchmark=nicheRpmBenchmarks.find(item=>item.niche===nicheBenchmarkMap[metrics.niche]);
  const revenueChartData=selectedNicheBenchmark?[
    {rpm:'Lower range',revenue:revViews/1000*selectedNicheBenchmark.low},
    {rpm:'Current RPM',revenue:revViews/1000*rpm},
    {rpm:'Upper range',revenue:revViews/1000*selectedNicheBenchmark.high}
  ]:[{rpm:'Current RPM',revenue:revViews/1000*rpm}];

  if(!entered) return (
    <div className="hero-page min-h-screen px-5 py-6 md:px-10 md:py-8">
      <header className="mx-auto max-w-7xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandMark/>
          <div><div className="font-bold tracking-tight">ViralScope<span className="accent-text">AI</span></div><div className="text-[10px] tracking-[.16em] text-slate-500">CREATOR INTELLIGENCE</div></div>
        </div>
        <div className="text-xs rounded-full border border-white/10 px-3 py-2 text-slate-400">Creator growth workspace</div>
      </header>

      <main className="mx-auto max-w-7xl min-h-[calc(100vh-100px)] grid lg:grid-cols-[1.05fr_.95fr] items-center gap-12 py-14 lg:py-10">
        <section className="max-w-2xl">
          <h1 className="mt-6 text-5xl md:text-7xl font-bold tracking-tight leading-[1.04]">Make your next <span className="accent-text">move count.</span></h1>
          <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-slate-400">Bring your creator numbers into focus. Explore growth scenarios, estimate revenue, and shape your next piece of content in one workspace.</p>
          <div className="mt-8 grid sm:grid-cols-3 gap-3">
            {[['01','Understand','Explore signals in your inputs.'],['02','Plan','Compare possible growth paths.'],['03','Create','Turn an idea into a stronger draft.']].map(([n,title,copy])=><div key={n} className="border-t border-white/10 pt-3"><div className="text-xs text-red-300">{n}</div><div className="mt-1 text-sm font-semibold tracking-tight">{title}</div><div className="mt-1 text-xs leading-relaxed text-slate-500">{copy}</div></div>)}
          </div>
          <button onClick={()=>setEntered(true)} className="accent mt-10 rounded-xl px-6 py-3.5 font-semibold active:scale-[0.98]">Open dashboard <span aria-hidden="true">→</span></button>
          <p className="mt-4 text-xs text-slate-600 leading-relaxed">Dashboard values are demo inputs. Estimates are directional and can be replaced with your own numbers.</p>
        </section>

        <section aria-label="Dashboard preview" className="hero-preview relative">
          <div className="absolute -inset-8 rounded-full bg-red-900/[.12] blur-3xl"></div>
          <div className="relative glass rounded-3xl p-5 md:p-7 border-white/10">
            <div className="flex justify-between items-start gap-4"><div><div className="text-xs text-slate-500">WORKSPACE PREVIEW</div><h2 className="mt-1 text-xl font-semibold tracking-tight">Creator overview</h2></div></div>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[['Growth outlook','Scenario-based'],['Revenue estimate','RPM-based']].map(([label,value])=><div key={label} className="rounded-xl border border-white/10 bg-black/10 p-4"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-sm font-semibold tracking-tight">{value}</div></div>)}
            </div>
            <div className="rounded-xl border border-white/10 bg-black/10 mt-3 p-4">
              <div className="flex justify-between text-xs"><span className="text-slate-400">Growth scenarios</span><span className="text-red-300">Your outlook</span></div>
              <div className="hero-bars mt-5 flex items-end gap-3 h-36">{[36,52,44,70,59,84,72,96,78,100,86,112].map((height,i)=><div key={i} style={{height:`${height}px`}} className={`flex-1 rounded-t-sm ${i>8?'bg-red-400/70':'bg-red-700/55'}`}></div>)}</div>
              <div className="mt-3 border-t border-white/10 pt-3 flex justify-between text-[10px] text-slate-600"><span>LOWER SCENARIO</span><span>HIGHER SCENARIO</span></div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 p-3"><div className="w-8 h-8 rounded-lg bg-red-400/10 grid place-items-center text-red-300">✦</div><div><div className="text-xs font-medium">Content analyzer</div><div className="text-[10px] text-slate-500 mt-0.5">Draft prompts and improvement ideas</div></div></div>
          </div>
        </section>
      </main>
    </div>
  );

  const Sidebar=()=>(
    <aside className={`sidebar ${mobileNav?'open':''} glass fixed inset-y-0 left-0 w-[238px] p-5 flex flex-col`}>
      <div className="flex items-center gap-3 px-2 mb-8">
        <BrandMark/>
        <div><div className="font-bold tracking-tight">ViralScope<span className="accent-text">AI</span></div><div className="text-[10px] text-slate-500">CREATOR INTELLIGENCE</div></div>
      </div>
      <nav className="space-y-1">
        {nav.map(n=>{
          const key=n==='Dashboard'?'Dashboard':n;
          return <button key={n} onClick={()=>{setActive(n);setMobileNav(false);document.getElementById(n.replaceAll(' ','-'))?.scrollIntoView({behavior:'smooth'})}} className={`nav-item w-full text-left px-3 py-3 rounded-xl text-sm flex gap-3 ${active===n?'active':''}`}>
            <span className="w-5 text-slate-400">{icons[n==='Dashboard'?'dashboard':n==='Analytics'?'analytics':n==='Trending Ideas'?'trending':n==='Growth Predictor'?'predict':n==='Revenue Calculator'?'revenue':'analyzer']}</span>{n}
          </button>
        })}
      </nav>
    </aside>
  );

  const Metric=({label,value,delta,color='text-white'})=>(
    <div className="glass card p-5"><div className="text-xs text-slate-400">{label}</div><div className={`text-2xl font-bold tracking-tight mt-2 ${color}`}>{value}</div>{delta&&<div className="text-xs text-slate-400 mt-2 leading-relaxed">{delta}</div>}</div>
  );

  const SectionTitle=({title,kicker})=> <div className="mb-5"><div className="text-xs text-red-300 uppercase tracking-[.16em]">{kicker}</div><h2 className="text-xl font-bold tracking-tight mt-1">{title}</h2></div>;

  return (
    <div className="app">
      <Sidebar/>
      <main className="lg:ml-[238px] p-4 md:p-7 max-w-[1500px]">
        <header className="flex justify-between items-center mb-6">
          <button className="lg:hidden field !w-auto" onClick={()=>setMobileNav(!mobileNav)}>Menu</button>
          <div><div className="text-xs text-slate-500">CREATOR COMMAND CENTER</div><h1 className="text-2xl font-bold tracking-tight">Your creator workspace</h1></div>
          <div className="text-xs rounded-full border border-red-400/30 px-3 py-2 text-red-300">Demo data</div>
        </header>

        <section id="Dashboard" className="grid xl:grid-cols-[380px_1fr] gap-5 mb-8">
          <div className="glass card p-5">
            <SectionTitle title="Growth inputs" kicker="Interactive analysis"/>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-slate-400">Platform<select className="field mt-1" value={metrics.platform} onChange={e=>{const platform=e.target.value;update('platform',platform);if(platform==='YouTube')updateNiche(metrics.niche);}}>{['YouTube','Instagram','TikTok','X (Twitter)','Twitch','Kick','Facebook','Facebook Live','Rumble'].map(x=><option key={x}>{x}</option>)}</select></label>
              <label className="text-xs text-slate-400">Niche<select className="field mt-1" value={metrics.niche} onChange={e=>updateNiche(e.target.value)}>{nicheOptions.map(niche=><option key={niche} value={niche}>{niche}</option>)}</select></label>
            </div>
            {[
              ['followers','Followers / subscribers',0,1000000,1000],
              ['views','Avg views per post',0,500000,1000],
              ['monthlyViews','Monthly views',0,10000000,10000],
              ['engagement','Engagement rate (%)',0,20,.1],
              ['frequency','Uploads per week',0,14,.5],
              ['rpm','RPM ($)',0,50,.1],
              ['target','Desired growth (%)',1,200,1]
            ].map(([k,label,min,max,step])=>(
              <label key={k} className="block mt-4 text-xs text-slate-400"><div className="flex justify-between"><span>{label}</span><b className="text-white">{k==='rpm'?'$':''}{Number(metrics[k]).toLocaleString()}</b></div><input className="range mt-2" type="range" min={min} max={max} step={step} value={metrics[k]} onChange={e=>k==='rpm'?updateRpm(+e.target.value):update(k,+e.target.value)} /></label>
            ))}
            <label className="block mt-4 text-xs text-slate-400">Prediction timeframe
              <select className="field mt-1" value={metrics.timeframe} onChange={e=>update('timeframe',+e.target.value)}><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option></select>
            </label>
            <button onClick={analyze} className="accent w-full mt-5 py-3 rounded-xl font-bold active:scale-[0.98]">Update estimates</button>
          </div>

          <div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <Metric label="Projected growth" value={`${(growth*100).toFixed(1)}%`} delta="Model estimate"/>
              <Metric label="Monthly views" value={format(projectedViews)} delta="Entered × model"/>
              <Metric label="Followers" value={format(projectedFollowers)} delta={`${metrics.timeframe}-day estimate`}/>
              <Metric label="Est. revenue" value={`$${format(projectedRevenue)}`} delta="RPM-based estimate"/>
            </div>
            <div className="glass card p-5 mt-4 h-[330px]">
              <div className="flex justify-between"><div><div className="text-sm font-semibold">Growth trajectory</div><div className="text-xs text-slate-500">{metrics.platform==='YouTube'?'Scenario from your inputs and niche growth reference':'Scenario from your current inputs'}</div></div><div className="text-xs text-red-300">+{(growth*100).toFixed(1)}% modeled</div></div>
              <ResponsiveContainer width="100%" height="74%">
                <AreaChart data={trajectoryData} margin={{top:25,right:5,left:-20,bottom:0}}>
                  <defs><linearGradient id="view" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ed1b36" stopOpacity=".48"/><stop offset="100%" stopColor="#ed1b36" stopOpacity="0"/></linearGradient></defs>
                  <CartesianGrid stroke="#252525" vertical={false}/>
                  <XAxis dataKey="day" stroke="#69708e" fontSize={11}/>
                  <YAxis stroke="#69708e" fontSize={11}/>
                  <Tooltip contentStyle={{background:'#151515',border:'1px solid #3a2428',borderRadius:'12px'}}/>
                  <Area type="monotone" dataKey="views" stroke="#ff5265" fill="url(#view)" strokeWidth={3}/>
                  <Line type="monotone" dataKey="followers" stroke="#cbd5e1" strokeWidth={2}/>
                </AreaChart>
              </ResponsiveContainer>
              {metrics.platform==='YouTube'&&<div className="text-[10px] text-slate-500 leading-relaxed">YouTube niche medians are directional: 2,642 channels tracked for about 12 days in late 2026, converted to monthly rates. Unlisted niches use the sample-wide median. <a className="text-red-300 hover:underline" href="https://returbe.com/blog/fastest-growing-youtube-niches" target="_blank" rel="noreferrer">Source and method</a>.</div>}
            </div>
            {analyzed&&<div className="mt-4 text-xs text-emerald-300">✓ Analysis updated using your latest inputs. Estimates are directional and uncertain.</div>}
          </div>
        </section>

        <section id="Analytics" className="mb-8 grid md:grid-cols-4 gap-4">
          <Metric label="Engagement rate" value={`${metrics.engagement}%`}/>
          <Metric label="Upload cadence" value={`${metrics.frequency}/week`}/>
          <Metric label="Est. monthly revenue" value={`$${format(metrics.monthlyViews/1000*metrics.rpm)}`}/>
          <Metric label="Content score" value={`${Math.min(99,Math.round(52+metrics.engagement*5+metrics.frequency*2))}/100`}/>
        </section>

        <section id="Trending-Ideas" className="mb-8">
          <SectionTitle title="Content idea starters" kicker="Niche-based prompts"/>
          <div className="glass card overflow-hidden">
            <div className="px-5 py-3 text-xs text-amber-300 border-b border-white/5">Demo suggestions only — not live platform trends or verified opportunity data.</div>
            <div className="grid md:grid-cols-3">
              {[
                {title:`A beginner's guide to ${metrics.niche}`, prompt:`Create a beginner-friendly ${metrics.niche} guide. What is one useful first step, and what common confusion can I clear up?`},
                {title:`Test a common ${metrics.niche} tip`, prompt:`Test one common ${metrics.niche} tip. Show the setup, what happened, and what viewers should take away.`},
                {title:`A week of learning ${metrics.niche}`, prompt:`Document one week of learning ${metrics.niche}: starting point, daily progress, setback, and honest result.`}
              ].map((idea,i)=><button key={idea.title} onClick={()=>{setContent(idea.prompt);setAnalysis(null);document.getElementById('Content-Analyzer')?.scrollIntoView({behavior:'smooth'});}} className="idea-card text-left p-5 border-b md:border-b-0 md:border-r border-white/10 hover:bg-white/[.03]">
                <div className="text-xs text-red-300">IDEA STARTER {i+1}</div><h3 className="font-semibold tracking-tight mt-2">{idea.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed mt-3">Turn this prompt into a draft in the content analyzer.</p>
                <span className="inline-block text-xs text-red-300 mt-4">Use this idea</span>
              </button>)}
            </div>
          </div>
        </section>

        <section id="Growth-Predictor" className="mb-8 grid lg:grid-cols-[1.3fr_.7fr] gap-5">
          <div className="glass card p-5 h-[390px]">
            <SectionTitle title="AI growth prediction" kicker="Estimated scenarios"/>
            <ResponsiveContainer width="100%" height="78%">
              <BarChart data={growthScenarioData}>
                <CartesianGrid stroke="#252525" vertical={false}/><XAxis dataKey="name" stroke="#69708e"/><YAxis stroke="#69708e"/><Tooltip contentStyle={{background:'#151515',border:'1px solid #3a2428'}}/><Bar dataKey="conservative" fill="#475569"/><Bar dataKey="expected" fill="#c1122a"/><Bar dataKey="optimistic" fill="#fb5265"/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="glass card p-5">
            <SectionTitle title="Target growth coverage" kicker="Scenario vs goal"/>
            <div className="text-5xl font-bold accent-text">{Math.min(100,Math.round(growth/(metrics.target/100)*100))}%</div>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">Expected growth as a share of your {metrics.target}% target over {metrics.timeframe} days.</p>
            <div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span>Conservative</span><b>{(growth*.55*100).toFixed(1)}%</b></div><div className="flex justify-between"><span>Expected</span><b>{(growth*100).toFixed(1)}%</b></div><div className="flex justify-between"><span>Optimistic</span><b>{(growth*1.55*100).toFixed(1)}%</b></div></div>
            <div className="mt-5 text-xs text-amber-300">Predictions are not forecasts based on verified historical account data; confidence depends heavily on niche, seasonality and platform changes.</div>
          </div>
        </section>

        <section id="Revenue-Calculator" className="mb-8 glass card p-5">
          <SectionTitle title="RPM & revenue intelligence" kicker="Interactive calculator"/>
          <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-6">
            <div>
              <label className="text-xs text-slate-400">Views<input type="number" className="field mt-1" value={revViews} onChange={e=>setRevViews(+e.target.value||0)} /></label>
              <label className="block mt-4 text-xs text-slate-400"><div className="flex justify-between"><span>RPM</span><b className="text-white">${rpm.toFixed(2)}</b></div><input className="range mt-2" type="range" min=".1" max="40" step=".1" value={rpm} onChange={e=>updateRpm(+e.target.value)} /></label>
              <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/5 p-4"><div className="text-xs text-slate-400">Estimated earnings</div><div className="text-2xl font-bold">${format(revViews/1000*rpm)}</div></div><div className="rounded-xl bg-white/5 p-4"><div className="text-xs text-slate-400">Future earnings</div><div className="text-2xl font-bold">${format(revViews*(1+growth)/1000*rpm)}</div></div></div>
            </div>
            <div className="h-[250px]">
              <div className="text-xs text-slate-500 mb-1">{selectedNicheBenchmark?`${selectedNicheBenchmark.niche} YouTube RPM range`:'Current RPM estimate'}</div>
              <ResponsiveContainer width="100%" height="92%"><BarChart data={revenueChartData}><CartesianGrid stroke="#252525" vertical={false}/><XAxis dataKey="rpm" stroke="#9a9a9a" fontSize={11}/><YAxis stroke="#69708e"/><Tooltip formatter={value=>`$${format(value)}`} contentStyle={{background:'#151515',border:'1px solid #3a2428'}}/><Bar dataKey="revenue" name="Estimated revenue" fill="#c1122a" radius={0}/></BarChart></ResponsiveContainer>
            </div>
          </div>
          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex flex-wrap justify-between items-end gap-3 mb-3">
              <div><h3 className="font-semibold tracking-tight">How RPM differs by niche</h3><p className="text-xs text-slate-400 mt-1 leading-relaxed">YouTube long-form median RPM and middle 50% range. Select a row to use its median in the calculator.</p></div>
              <div className="text-[10px] text-slate-500">USD per 1,000 views</div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {nicheRpmBenchmarks.map(item=><button key={item.niche} onClick={()=>updateRpm(item.median)} className="text-left rounded-xl border border-white/10 bg-black/10 px-3 py-2.5 hover:border-red-400/40 transition-colors">
                <div className="flex justify-between items-center gap-2"><span className="text-xs font-medium">{item.niche}</span><span className="text-sm font-semibold text-red-300">${item.median.toFixed(2)}</span></div>
                <div className="text-[10px] text-slate-500 mt-1">Typical middle range: ${item.low.toFixed(2)}–${item.high.toFixed(2)}</div>
              </button>)}
            </div>
            <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">Reference sample: 300 monetized YouTube channels, May 2025–May 2026. Actual RPM varies with audience location, format, season, and channel. <a className="text-red-300 hover:underline" href="https://air.io/en/air-data-findings/how-much-does-youtube-really-pay-in-2026-real-rpm-data-from-300-channels" target="_blank" rel="noreferrer">Source and methodology</a>.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-3 mt-5 text-sm">
            <div className="rounded-xl bg-red-500/10 p-4"><b>Monetization</b><p className="text-slate-400 mt-1">Diversify ads, memberships and digital products.</p></div>
            <div className="rounded-xl bg-blue-500/10 p-4"><b>Sponsorships</b><p className="text-slate-400 mt-1">Build a media kit and target adjacent brands.</p></div>
            <div className="rounded-xl bg-emerald-500/10 p-4"><b>Affiliates</b><p className="text-slate-400 mt-1">Use relevant tools and disclose partnerships clearly.</p></div>
          </div>
        </section>

        <section id="Content-Analyzer" className="mb-8">
          <SectionTitle title="AI content improvement" kicker="URL or description"/>
          <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-5">
            <div className="glass card p-5">
              <textarea className="field min-h-[180px]" placeholder="Paste a content URL or describe the post/video..." value={content} onChange={e=>setContent(e.target.value)} />
              <button onClick={analyzeContent} disabled={!content.trim()||analyzing} className="accent w-full mt-4 py-3 rounded-xl font-bold disabled:opacity-40">{analyzing?'Analyzing...':'Analyze Content'}</button>
              {analysisError&&<p role="alert" className="text-sm text-red-300 mt-3">{analysisError}</p>}
            </div>
            <div className="glass card p-5">
              {!analysis?<div className="h-full min-h-[260px] grid place-items-center text-slate-500 text-sm">Add content to generate improvement recommendations.</div>:<div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="md:col-span-2 text-xs text-slate-400">Detected niche: <b className="text-red-300">{analysis.detectedNiche}</b>{analysis.demo&&<span> · Local demo suggestions</span>}{metrics.platform==='YouTube'?' · dashboard niche, RPM and growth estimate updated':' · dashboard niche updated'}</div>
                <div><b className="text-red-300">Better titles</b><ul className="mt-2 space-y-2 text-slate-300">{analysis.titles.map(x=><li key={x}>• {x}</li>)}</ul></div>
                <div><b className="text-red-300">Stronger hooks</b><ul className="mt-2 space-y-2 text-slate-300">{analysis.hooks.map(x=><li key={x}>• {x}</li>)}</ul></div>
                <div><b className="text-red-300">Caption direction</b><p className="mt-2 text-slate-300">{analysis.caption}</p></div>
                <div><b className="text-red-300">Hashtags</b><p className="mt-2 text-slate-300">{analysis.hashtags.join(' ')}</p></div>
                <div><b className="text-red-300">Thumbnail</b><p className="mt-2 text-slate-300">{analysis.thumbnail}</p></div>
                <div><b className="text-red-300">Structure & posting</b><p className="mt-2 text-slate-300">{analysis.structure}<br/><br/> {analysis.posting}</p></div>
              </div>}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
