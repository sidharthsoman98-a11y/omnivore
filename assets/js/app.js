// OMNIVORE. Curiosity without a curriculum.
// This file is assembled from the app's sections; edit it directly.
import * as C from './crypto.js';
import { PROVIDERS, ORDER, AIError, listModels, complete, parseJSON, cleanKey, keyProblem, pickFast, LOG as AILOG, setOnLog } from './ai.js';
import { motif, keywords } from './motifs.js';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const now=()=>Date.now();
const MIN=6e4,DAY=864e5,CAP=3*3600e3,REV=[2,7,30];
const pad2=n=>String(n).padStart(2,'0');
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const fdate=t=>t?new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const fmin=ms=>{const m=Math.round(ms/MIN);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')};
const RMQ=matchMedia('(prefers-reduced-motion: reduce)');
const rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
/* ---------- Topic universe ---------- */
const CATS=[['phil','Philosophy'],['psych','Psychology'],['soc','Society & anthropology'],['pol','Politics & policy'],['geo','Geopolitics'],['hist','World history'],['india','India, past & present'],['econ','Economics & money'],['biz','Business & brands'],['tech','Technology & AI'],['sci','Science & space'],['math','Mathematics & logic'],['eng','Engineering & how things work'],['body','Body & medicine'],['sport','Sporting culture'],['games','Football, cricket, tennis, F1'],['vgame','Video games'],['film','Cinema & TV'],['music','Music'],['lit','Literature'],['myth','Religion & mythology'],['art','Art, design & architecture'],['photo','Photography'],['fashion','Fashion & style'],['food','Food & cuisine'],['travel','Geography & travel'],['city','Cities & urban life'],['net','Internet culture'],['media','News & media'],['law','Law & ethics'],['lang','Language'],['eco','Climate & nature'],['odd','Rabbit holes']];
const CAT=Object.fromEntries(CATS);
const DIFF={1:'Accessible',2:'Intermediate',3:'Demanding'};
/* Brain metaphor: hemisphere zone and a region for each subject (labelled in-app as a metaphor, not neuroscience) */
const ZONE={math:'L',eng:'L',fashion:'R',vgame:'R',media:'B',city:'B',myth:'B',econ:'L',biz:'L',pol:'L',law:'L',lang:'L',tech:'L',sci:'L',geo:'L',body:'L',art:'R',photo:'R',film:'R',music:'R',lit:'R',food:'R',travel:'R',phil:'B',psych:'B',soc:'B',hist:'B',india:'B',net:'B',odd:'B',eco:'B',sport:'B',games:'B'};
const ZNAME={L:'Analytic',R:'Expressive',B:'Bridge'};
const REG={math:'Left angular gyrus',eng:'Left intraparietal sulcus',fashion:'Right fusiform gyrus',vgame:'Right premotor cortex',media:'Anterior cingulate cortex',city:'Entorhinal cortex',myth:'Temporal pole',econ:'Left prefrontal cortex',biz:'Left lateral frontal lobe',pol:'Left superior frontal gyrus',law:'Left inferior frontal gyrus',lang:'Left temporal language areas',tech:'Left parietal lobe',sci:'Left parieto-occipital region',geo:'Left supramarginal gyrus',body:'Left sensorimotor strip',art:'Right occipital lobe',photo:'Right lateral occipital cortex',film:'Right dorsal visual stream',music:'Right auditory cortex',lit:'Right anterior temporal lobe',food:'Right insula',travel:'Right parietal lobe',phil:'Medial prefrontal cortex',psych:'Medial prefrontal cortex',soc:'Cingulate cortex',odd:'Amygdala',hist:'Hippocampus',india:'Hippocampus',net:'Thalamus',eco:'Precuneus',sport:'Cerebellum',games:'Cerebellum'};
window.OMNI_REGIONS=Object.fromEntries(CATS.map(([k,n])=>[k,{cat:n,region:REG[k],extra:''}]));
/* top-down positions for the learning graph: x left to right, y front (top) to back */
const TOP={math:[.2,.38],eng:[.27,.84],fashion:[.9,.86],vgame:[.66,.38],media:[.5,.8],city:[.38,.68],myth:[.62,.84],econ:[.27,.2],biz:[.14,.28],pol:[.36,.24],law:[.13,.16],lang:[.08,.45],tech:[.31,.52],sci:[.22,.7],geo:[.13,.6],body:[.37,.42],art:[.72,.8],photo:[.86,.68],film:[.62,.72],music:[.92,.45],lit:[.87,.3],food:[.79,.18],travel:[.73,.52],phil:[.46,.12],psych:[.54,.19],soc:[.46,.36],odd:[.54,.29],net:[.54,.43],hist:[.46,.52],india:[.54,.58],eco:[.46,.68],sport:[.43,.9],games:[.57,.9]};
const SEED={
phil:`2|The philosophical problem of personal identity|What makes you the same person over time, when your body, memories and character all change?
1|The trolley problem and why it won't go away|A thought experiment that sounds silly until you have to programme a self-driving car.
1|Stoicism's revival as a self-help brand|How a Roman philosophy of endurance became a productivity aesthetic, and what got lost.
3|Nagarjuna and the Buddhist idea of emptiness|A second-century Indian logician whose arguments still unsettle Western metaphysics.
2|What existentialism actually claims|Beyond the black turtlenecks: freedom, anguish and making meaning without a script.
1|The ship of Theseus and the problem of change|The oldest puzzle about whether anything, from a boat to a band, stays the same.
2|Why the free will debate refuses to die|Some neuroscience suggests brain activity precedes awareness of choosing, yet courts still hold people responsible.
2|Effective altruism: its rise, its scandal and its critics|A movement to do the most good with maths, and what the FTX collapse revealed about it.
2|Charvaka: India's ancient materialists|Sceptics who rejected gods, rebirth and scripture, known mainly through the writings of the philosophers who opposed them.
2|Plato's cave in the age of the algorithm|An allegory written about 2,400 years ago reads uncomfortably like a description of a personalised feed.
2|Utilitarianism and its uncomfortable sums|Bentham wanted his preserved body displayed, and it still sits in a glass case at University College London.
3|Wittgenstein and the limits of language|He thought he had solved philosophy, quit to teach primary school, then came back to dismantle his own book.
2|Advaita Vedanta and the self that isn't separate|Shankara argued the individual self and ultimate reality are one, an idea that still shapes Indian thought.
1|Simone de Beauvoir and 'one is not born a woman'|Published in 1949, The Second Sex sold quickly, was condemned by the Vatican and became a founding text of modern feminism.
2|The experience machine: would you plug in?|Robert Nozick asked whether you would choose a perfect simulated life, and most people say no. Why?
3|Absurdism: Camus and the myth of Sisyphus|Camus argued we must imagine Sisyphus happy, a strange kind of hope for a pointless universe.`,
psych:`1|Why do humans believe in conspiracy theories?|Pattern-seeking, distrust and belonging explain more than gullibility does.
1|The psychology of nostalgia|Once diagnosed as a disease of soldiers, now one of marketing's strongest levers.
2|The replication crisis in psychology|Why famous findings like power posing and ego depletion failed when retested.
1|Loss aversion: why losing hurts more than winning pleases|The asymmetry behind insurance, sunk costs and bad trading decisions.
2|The Stanford Prison Experiment, reconsidered|A textbook study about situational cruelty that may have been coached.
1|Procrastination as a mood problem, not a time problem|Research recasts delay as avoiding bad feelings rather than mismanaging hours.
2|The Dunning-Kruger effect and how it gets misused|The internet's favourite insult rests on shakier statistics than most people realise.
1|Flow: the psychology of total absorption|Why time disappears for surgeons, gamers, footballers and musicians.
2|Cognitive dissonance and the cult that predicted the end of the world|When the flying saucer didn't come in 1954, the believers became more convinced, not less.
1|The marshmallow test, revisited|A famous study on delayed gratification looks different once family income is taken into account.
2|Why we remember things that never happened|Elizabeth Loftus showed that people can be led to remember being lost in a shopping mall as children.
2|The bystander effect and the Kitty Genovese story|The case that launched the research was misreported, but the psychology it sparked still holds.
1|Attachment styles: science or pop psychology?|A theory built on infants and strange rooms became the internet's favourite way to explain dating.
2|Choice overload and the jam study|Shoppers offered 24 jams were less likely to buy than those offered six. Does it replicate?
3|The predictive brain: perception as controlled hallucination|Neuroscientists increasingly argue the brain guesses the world first and checks the senses second.`,
soc:`1|Why do football clubs become part of people's identities?|Place, family inheritance and tribe in a game that is now a global business.
1|The unwritten rules of queueing across cultures|Fairness, order and why some societies barely queue at all.
2|How caste survives in modern workplaces and apps|An ancient hierarchy that shows up in hiring, housing and matrimonial filters.
2|Gift economies and why a gift is never free|Marcel Mauss, the potlatch and the obligations hidden in generosity.
1|The loneliness epidemic: real or overstated?|Loneliness is widely reported as rising, but the long-run data is mixed and depends on how it is measured.
1|Why we tip, and who it really serves|A custom tangled up with low wages, and why it varies so much by country.
2|Bowling Alone and the decline of social capital|Robert Putnam's argument that civic life is eroding, and the case against it.
1|Why Indian weddings keep getting bigger|Status, kinship and a wedding economy worth billions.
2|Why do we fear crime more as it falls?|In many countries surveys show people think crime is rising even in years when it is falling.
1|The joint family and its slow transformation in India|Nuclear households are now the most common type in Indian surveys, yet kin networks still shape marriage, care and money.
2|Meritocracy and its discontents|Michael Young's 1958 satire popularised the word 'meritocracy' as a warning, not an ideal.
2|Why rituals survive in secular societies|Graduations, birthday candles and minute silences: secular life is full of rituals that work like religion.
3|Moral panics from comics to video games|In 1954 the US Senate held hearings on whether comic books caused juvenile delinquency.
2|The sociology of cricket fandom in South Asia|Cricket became the shared language of a region partitioned by politics.
1|Why people move: the push and pull of migration|India has the world's largest diaspora: more people born in India live abroad than from any other country.`,
pol:`2|How first-past-the-post shapes party systems|Duverger's law and why some democracies drift toward two parties.
2|Universal basic income: what the pilots found|Kenya, Finland and the experiments that tested no-strings cash.
2|Why populism surged in the 2010s|Economic anxiety, cultural backlash or a changed media system?
2|What the Nordic welfare model really is|High taxes, strong unions and trust, and why it is hard to copy.
2|Regulatory capture: when the regulated write the rules|How industries come to shape the agencies meant to oversee them.
2|The idea of the deep state|Bureaucratic resistance, conspiracy theory, or a bit of both?
1|India's electronic voting machines and the trust debate|The world's largest election machinery and the arguments around it.
2|Participatory budgeting: citizens spending public money|From Porto Alegre to Pune, democracy at the scale of potholes.
2|Why do democracies backslide?|Most modern democracies that fail are dismantled slowly by elected leaders, not overthrown in coups.
2|Federalism in India: cooperative or competitive?|GST required states to give up taxing powers, the biggest change to Indian fiscal federalism in decades.
1|How lobbying actually works|Lobbying is legal, often useful and sometimes indistinguishable from buying access. Where is the line?
2|The politics of the census|Census numbers decide seats, money and recognition, which is why counting people is political.
3|Proportional representation versus winner-takes-all|New Zealand switched electoral systems by referendum in the 1990s. What changed?
2|Why voter turnout varies so much|Australia fines people who don't vote, and turnout there has been around 90 per cent for a century.
2|The welfare state's surprising conservative origins|Bismarck introduced state pensions and health insurance partly to undercut the socialists.`,
geo:`2|Why the Strait of Malacca matters to everyone|A narrow channel carrying a huge share of world trade and China's oil.
2|Belt and Road: development finance or debt trap?|China's infrastructure push and the contested story of Hambantota port.
1|Why so many African borders are straight lines|The Berlin Conference set rules for colonial claims, but later treaties drew most African borders, often along lines of latitude and longitude.
2|The Arctic as the next great-power frontier|Melting ice, new shipping lanes and a quiet scramble for resources.
2|From non-alignment to multi-alignment in Indian foreign policy|How India balances the US, Russia and China without picking a side.
2|The Indus Waters Treaty|A water-sharing deal that survived three wars and is now under strain.
2|Why sanctions rarely topple regimes|Economic pressure, its human costs and its limited record.
2|Semiconductors, Taiwan and the geopolitics of chips|Why one island's factories sit at the centre of global security.
2|Why Kashmir remains unresolved|A dispute born in 1947 involves three nuclear-armed neighbours and the people who live there.
2|The Panama Canal and the geography of trade|Droughts lowered water levels so far in 2023 that the canal had to restrict ship crossings.
1|Why Russia keeps looking for warm-water ports|Geography has shaped Russian strategy for centuries, from the Baltic to the Black Sea.
3|Water wars: the Nile and the Grand Ethiopian Renaissance Dam|Africa's largest hydroelectric dam sits upstream of Egypt, which depends on the Nile for nearly all its water.
2|The South China Sea and the nine-dash line|An international tribunal rejected China's claim in 2016, and the dispute carried on regardless.
2|Why Singapore punches above its weight|A city state with no natural resources became one of the richest places on earth.
2|The Quad and the Indo-Pacific idea|How a loose grouping of India, Japan, Australia and the US became a strategic idea.`,
hist:`2|The history of propaganda in modern warfare|From First World War posters to short-form video, how states sell war.
2|How the printing press broke Europe apart|Gutenberg, Luther and a fifteenth-century information explosion.
2|The Mongol Empire as an engine of globalisation|Brutal conquerors who also stitched Eurasia into one trading network.
2|The Library of Alexandria and the myth of the single fire|A slow decline, not one dramatic catastrophe.
2|The Haitian Revolution|The only successful slave revolt to found a nation, and the debt it was made to pay.
1|The travels of Ibn Battuta|A fourteenth-century Moroccan who covered far more ground than Marco Polo.
1|The Cuban Missile Crisis, day by day|Thirteen days when nuclear war nearly started through miscalculation.
2|Rosa Luxemburg and the argument over revolution|A socialist thinker murdered in 1919 whose critique of both reformists and Lenin still divides the left.
2|The Partition of India and the making of two nations|Cyril Radcliffe drew the border in about five weeks, having never visited India before.
1|The Black Death and the world it left behind|Plague killed perhaps a third of Europe and, for survivors, wages rose.
2|The East India Company: a corporation that ruled a subcontinent|By 1803 the Company's private army numbered around 260,000, larger than the British Army of the time.
2|The fall of the Berlin Wall|A garbled press briefing on 9 November 1989 helped open the border earlier and more abruptly than planned.
3|The Opium Wars and China's century of humiliation|Britain fought two wars with China over trade and opium, and their memory still shapes Chinese politics.
2|The Meiji Restoration: how Japan modernised in a generation|Within about 40 years Japan went from closed feudal country to defeating Russia in a war.
1|The history of the calendar|Britain skipped 11 days in September 1752 to switch to the Gregorian calendar.`,
india:`2|The Indus Valley Civilisation's undeciphered script|A planned urban culture whose writing nobody can read.
2|The Green Revolution's mixed legacy in Punjab|Famine averted, aquifers drained and a farm crisis seeded.
1|Why UPI became a global payments case study|A public, interoperable payments rail now carries most of India's retail digital payments by volume.
2|The Emergency of 1975 to 1977|Twenty-one months when Indian democracy was suspended, and how it ended.
2|How the Indian Constitution was argued into being|Ambedkar, the Constituent Assembly debates and a document built to change.
2|The Chola navy and India's maritime past|A South Indian empire whose fleets raided Srivijaya in 1025 and dominated Bay of Bengal trade.
2|The Kerala model of development|High literacy and life expectancy achieved at low incomes, and the pressures on the model now.
2|The 1991 balance of payments crisis|Gold flown to London and the reforms that reshaped the economy.
2|How rich was the Mughal economy?|A quarter of world output, or a statistic that needs unpacking?
2|The Vijayanagara Empire and the ruins of Hampi|Foreign visitors described Vijayanagara as one of the largest and richest cities in the world.
2|Ashoka: from conquest to dhamma|After the bloody Kalinga war, an emperor carved his remorse and his rules into rock across India.
1|The story of the Indian Railways|One of the world's biggest employers began with a 34 km run from Bombay to Thane in 1853.
2|The Swadeshi movement and the politics of cloth|Boycotting British cloth became mass politics from 1905, and Gandhi later made the spinning wheel its symbol.
3|The Bhakti movement and the democratisation of devotion|Poet-saints from many castes sang to god in everyday languages, challenging priestly authority.
2|The Aadhaar experiment|The world's largest biometric ID system has enrolled well over a billion people. At what cost?
1|How cricket became an Indian game|A sport brought by colonisers turned into one of the biggest symbols of Indian identity.
2|The Harappan city plan and ancient urban engineering|Over 4,000 years ago Indus cities had planned streets, standard bricks and covered drains.
2|The Kohinoor and the politics of returning treasures|The diamond passed through many hands before ending up in the British crown jewels.`,
econ:`1|How did money evolve from physical objects to digital systems?|Shells, coins, paper, ledgers and now code: what money actually is.
1|Why inflation hits poorer households hardest|How rising prices quietly redistribute wealth.
2|The economics of the luxury goods industry|Luxury houses sell status and scarcity, and price rises can feed desire, but only up to a point.
2|Why minimum wage rises didn't cause the predicted job losses|Card and Krueger's 1994 study and monopsony theory challenged textbook predictions, though economists still disagree on the evidence.
2|What actually caused the 2008 financial crisis|Subprime loans, leverage and the shadow banking system.
1|Compound interest and the cost of waiting|Because growth builds on past growth, starting to save earlier can matter as much as chasing higher returns.
2|Elinor Ostrom and the tragedy of the commons|A Nobel laureate who showed communities often manage shared resources well.
2|Why housing became unaffordable in big cities|Zoning, finance and a global squeeze on renters and first-time buyers.
2|Why do countries get rich?|Economists still argue whether institutions, geography or culture explain the wealth of nations.
1|The economics of cricket's broadcast rights|IPL media rights for 2023 to 2027 sold for more than 48,000 crore rupees.
2|What a central bank actually does|Raising interest rates to fight inflation works partly by making people expect lower inflation.
2|The informal economy and the people it hides|Most Indian workers have no written contract, no pension and no paid leave.
3|Hyperinflation from Weimar to Zimbabwe|Zimbabwe issued a 100 trillion dollar note in January 2009, as its currency lost value by the day.
2|Why do some prices end in 99?|Charm pricing exploits how we read numbers from left to right.
2|Trade wars and who actually pays tariffs|Studies of recent tariffs found the cost fell mostly on domestic importers and consumers.`,
biz:`1|The myth that Apple never does market research|Design-led strategy, and what the story leaves out.
1|The razor-and-blades business model|Cheap printers, expensive ink, and why the trick keeps working.
2|How Zara rewired the fashion supply chain|Two-week design cycles, and who pays for fast fashion.
1|Why Kodak failed despite inventing the digital camera|The innovator's dilemma inside one company.
2|Amul and the power of the cooperative model|A farmer-owned brand that held off multinationals.
2|Network effects and why platforms win big|Why the biggest marketplace tends to keep getting bigger.
1|The rise and fall of WeWork|Office leases dressed up as a technology company.
2|Why Tata bought Jaguar Land Rover|An Indian conglomerate rescuing a British icon, and what it paid off.
2|How Netflix killed Blockbuster, and nearly itself|Blockbuster reportedly passed on buying Netflix for 50 million dollars in 2000.
1|The story of Infosys and India's IT boom|Seven engineers started a company in 1981 with 10,000 rupees.
2|Why brands go woke and then go quiet|Brands rushed into social causes in the late 2010s and many then retreated.
2|The Toyota Production System|Toyota let any worker stop the production line, and quality went up.
3|Private equity: what it does to companies|Private equity firms buy companies with borrowed money and load the debt onto the company.
2|How Paper Boat and Indian D2C brands sell nostalgia|Indian drinks brands bottled childhood flavours such as aam panna and jaljeera.
1|The Coca-Cola recipe and the business of secrets|Trade secrets can last forever, which is why some companies prefer them to patents.`,
tech:`2|How large language models actually work|Predicting the next word, at a scale that produces something like reasoning.
2|Why encryption is a political battleground|Backdoors, privacy and the fight over message traceability.
1|The attention economy and the infinite scroll|Aza Raskin, who created infinite scroll, has said he regrets how it was used.
1|Undersea cables: how the internet physically works|Submarine fibre-optic cables carry the great majority of international data traffic, with satellites handling only a small share.
2|Open source: why people give away software|Linux, licences and the strange economics of free code.
1|The smartphone before the iPhone|BlackBerry, Nokia and the phones everyone has forgotten.
2|Algorithmic bias in hiring and lending|How models learn the prejudices buried in their training data.
2|Moore's law and what comes after it|Sixty years of doubling, and the physics now in the way.
2|How GPS works, and why relativity matters|Satellite clocks run fast relative to the ground, and uncorrected the error would add up to roughly 10 km a day.
1|The history of the password|Fernando Corbato, who helped introduce computer passwords at MIT in the early 1960s, later called them a kind of nightmare.
2|How recommendation algorithms decide what you see|YouTube has said most viewing time on its platform comes from videos its recommendation system suggests.
3|Quantum computing: what's real and what's hype|Quantum computers should excel at a few problems, such as simulation and factoring, and offer no help with most everyday computing.
2|The Y2K bug: overhyped or quietly solved?|Billions were spent fixing date code before 2000, and almost nothing broke. Was it wasted?
2|How deepfakes work and how to spot them|Generative models can fake faces and voices convincingly from limited footage, and detection is a moving target.
2|India's digital public infrastructure|Aadhaar, UPI and DigiLocker together became a model other countries study and copy.`,
sci:`1|Why the sky is blue and sunsets are red|Rayleigh scattering and a childhood question with a satisfying answer.
2|What dark matter is, and isn't|About five-sixths of the matter in the universe is dark matter, and no one has detected a particle of it.
2|CRISPR and the ethics of editing genes|A bacterial immune trick turned into a precision tool.
3|Why time runs slower near massive objects|General relativity, GPS satellites and the tidal planet in Interstellar.
1|Chandrayaan-3 and India's low-cost space programme|ISRO landed near the Moon's south pole in August 2023 for a reported cost of about 6 billion rupees.
1|The Fermi paradox|If intelligent life should be common, where is everybody?
3|Quantum entanglement without the mysticism|What Einstein called spooky, and what it does and does not allow.
2|Evolution's most misunderstood ideas|Survival of the fittest doesn't mean what most people think it means.
2|How vaccines trained the immune system long before mRNA|Edward Jenner used cowpox in 1796, and the word vaccine comes from the Latin for cow.
1|Why plate tectonics took 50 years to be accepted|Alfred Wegener proposed continental drift in 1912 and was largely dismissed until the 1960s.
2|The James Webb Space Telescope's first discoveries|Webb sits about 1.5 million km from Earth and sees the early universe in infrared.
3|The measurement problem in quantum mechanics|Physicists agree on the equations and still argue about what happens when we look.
2|Why the dinosaurs died, and why it took so long to prove|The Chicxulub crater in Mexico was linked to the extinction only in 1991.
1|How Raman scattering won India a Nobel Prize|C. V. Raman discovered the effect in 1928 using simple equipment in Calcutta.
2|What is entropy, and why does time only go forward?|The arrow of time may come from the universe starting in a very ordered state.
2|The Higgs boson: what was found and why it matters|CERN announced the discovery in 2012, almost 50 years after the particle was predicted.
2|Why octopuses are so intelligent|Octopuses have most of their neurons in their arms.`,
body:`1|Why we sleep, and what happens when we don't|Memory, brain clean-up and the real cost of the all-nighter.
2|The gut microbiome: what's real and what's hype|Trillions of bacteria and a booming supplement industry.
2|How mRNA vaccines work|The technology behind the fastest vaccine development in history.
2|Antibiotic resistance, the slow pandemic|How overuse on farms and in clinics threatens modern medicine.
2|Why some things are addictive and others aren't|Dopamine, habit and the environments built around us.
1|The placebo effect|Inert pills that help, sometimes even when patients know they're inert.
1|How muscles actually grow|Mechanical tension, protein and progressive overload.
2|Ayurveda and the evidence question|An ancient system, modern trials and the regulation debate.
2|Why we get fevers and why they might help|Fever is an evolved defence, which is why lowering it doesn't always speed recovery.
1|How the heart keeps time|The heart has its own pacemaker cells and beats roughly 100,000 times a day.
2|The science of ageing: can it be slowed?|Some animals, such as certain jellyfish, can revert to earlier life stages.
2|Diabetes in India: why so many, so young?|India has one of the largest numbers of people with diabetes, often at lower body weights.
3|How the brain's reward system really works|Dopamine is more about wanting and predicting rewards than about pleasure itself.
2|Why exercise works on the brain|Aerobic exercise is linked to growth in the hippocampus, a region tied to memory.
1|The history of anaesthesia|Before 1846 surgeons were prized for speed because patients were awake.`,
sport:`1|Moneyball and the analytics revolution in sport|The Oakland Athletics, with a small budget, used statistics to find undervalued players, and the approach spread across sport.
2|Sport and apartheid: the boycotts that mattered|How sporting isolation helped pressure South Africa's regime.
2|The economics of the IPL|Franchises, media rights and the world's richest cricket league.
2|Why the Olympics often leave host cities in debt|Montreal's 1976 Games took about three decades to pay off, and many hosts have since overrun their budgets.
2|Doping from East Germany to Lance Armstrong|State programmes, cycling scandals and an arms race with the testers.
1|1983 and the making of India's cricket obsession|India won the 1983 World Cup as heavy outsiders, and the victory is widely seen as the start of cricket's boom there.
1|Muhammad Ali and the athlete as activist|From refusing the draft to taking the knee.
2|Why marathon times keep falling|Kelvin Kiptum ran 2:00:35 in 2023, and Eliud Kipchoge's unofficial sub-two run in 2019 showed what pacing and shoes can do.
2|Women's cricket and the WPL moment|The Women's Premier League's first auction in 2023 made some players crorepatis overnight.
1|Why home advantage exists|Home teams win more across most sports, and matches played in empty stadiums during the pandemic tested the explanations.
2|Kabaddi's reinvention as a TV sport|The Pro Kabaddi League, launched in 2014, turned a traditional contact game into a televised franchise sport.
2|The science of the perfect penalty|Goalkeepers almost always dive left or right, yet a shot aimed at the centre is often the better bet.
3|Sportswashing: states buying soft power|Gulf states own major football clubs and host world events. Critics call it sportswashing; governments call it economic strategy.
2|The four-minute mile and the psychology of limits|Roger Bannister broke four minutes in 1954, and others soon followed.
1|Chess in India: from Anand to a generation of prodigies|India has produced more than 80 grandmasters, many of them teenagers, after Viswanathan Anand's rise.`,
games:`2|Total Football and the Dutch revolution|Cruyff, space and the ideas behind modern pressing.
1|How expected goals changed football analysis|A number that explains why the scoreline sometimes lies.
2|Why Formula 1 is a constructors' sport|Aerodynamics, budget caps and how much the car really matters.
1|The Federer, Nadal and Djokovic era|Three players, over sixty Grand Slams, and a long argument about who is greatest of all time.
2|Guardiola's positional play|Possession as defence, and the critics who call it sterile.
1|How DRS and ball-tracking changed cricket|Technology, umpiring and the umpire's call controversy.
1|Why Test cricket survives|Five days, possible draws, and a format always said to be dying.
2|The 50+1 rule in German football|Fan ownership against billionaire clubs.
2|The offside rule and why it keeps changing|Offside has been rewritten repeatedly since the 1860s, and VAR reopened the argument.
2|Why Brazil's 1970 team is still called the greatest|Brazil won all six games at the 1970 World Cup with Pelé, Tostão, Gérson, Jairzinho and Rivelino in one attack.
1|The Ashes: an urn the size of a pepper pot|A pepper-pot-sized urn from 1882-83, kept at Lord's, which rarely travels even when the series is won overseas.
2|Senna, Prost and F1's greatest rivalry|Team-mates at McLaren, they collided at Suzuka in 1989 and again in 1990 with the title at stake.
2|How T20 changed batting|Batters now play shots that would have been considered reckless a generation ago.
3|Gegenpressing and the modern football press|Teams now win the ball back high up the pitch within seconds of losing it.
1|Wimbledon's traditions and why they last|Wimbledon asks players to wear almost entirely white, a tradition that goes back to Victorian times.`,
film:`2|Why do film directors use different aspect ratios?|The shape of the frame as a storytelling choice.
2|The Kuleshov effect and the grammar of editing|How a cut creates meaning that is in neither shot.
2|Satyajit Ray and the Apu trilogy|How a Bengali debut changed world cinema.
1|The Malayalam new wave|Small budgets, sharp scripts and Kerala's cinema renaissance.
1|Why Hollywood makes so many sequels|Risk, intellectual property and franchise economics.
2|Italian neorealism|Non-actors, real streets and post-war cinema stripped bare.
1|How The Sopranos changed television|Prestige TV, the antihero and the golden age of the series.
2|How film scores steer your emotions|Leitmotifs, silence and why trailers all sound the same.
2|Bollywood's song and dance, explained|Songs in Hindi cinema do the work that voiceover and montage do elsewhere.
1|How Pixar tells stories|A widely shared Pixar-linked story template runs: once upon a time, every day, until one day, because of that, until finally.
2|Kurosawa and the samurai film|Seven Samurai was remade as The Magnificent Seven and shaped modern action cinema.
3|The French New Wave|Young critics turned directors broke the rules of cinema with jump cuts and handheld cameras.
2|Why horror films are so profitable|Horror often costs little and can earn many times its budget, though plenty of horror films still flop.
2|K-dramas and the Korean wave|South Korea's government actively backed its cultural exports in the 1990s and 2000s.
1|How dubbing and subtitles shape what we watch|Audiences in some countries prefer dubbing while others insist on subtitles.`,
music:`1|How streaming changed the economics of music|Fractions of a cent per play, and who actually gets paid.
1|The birth of hip-hop in the Bronx|Block parties, breakbeats and a culture built out of neglect.
1|A. R. Rahman and the sound of 1990s India|How one soundtrack reset the rules of film music.
2|Why the blues sits under almost all popular music|Twelve bars, blue notes and the roots of rock.
2|Carnatic and Hindustani: how Indian classical music split|Two systems from shared roots, with different philosophies.
2|The loudness war|Why modern recordings got louder and flatter.
1|Punk as a political movement|Three chords, a DIY ethic and anger at the establishment.
1|Why the same four chords are everywhere|The progression behind hundreds of hits, and why it works.
2|How Bollywood playback singers became stars|Lata Mangeshkar was long credited with recording thousands of songs in dozens of languages.
1|Why music gives us chills|Musical frisson is linked to the brain's dopamine reward system.
2|The Beatles and the invention of the studio album|Sgt Pepper's was built over five months after the Beatles quit touring, using studio techniques hard to reproduce on stage.
3|Indian film music's debt to Western jazz|Goa's jazz musicians arranged and played much of Bollywood's music in the 1950s and 60s.
2|Auto-Tune: from studio trick to sound of a generation|A tool invented to correct pitch became an instrument of its own after Cher's Believe.
2|How K-pop built a global industry|K-pop idols train for years in company systems before debuting.
1|Why we can't stop listening to the same songs|Familiarity is a major reason people like music, often more than novelty.`,
lit:`2|Why Kafka still feels modern|Bureaucracy, guilt and how a surname became an adjective.
2|Magical realism from Marquez to Rushdie|The miraculous told in a deadpan voice.
1|Orwell versus Huxley: which dystopia came true?|Surveillance and fear, or distraction and pleasure.
2|The Mahabharata as political literature|Dharma, war and moral ambiguity in an epic about power.
2|Toni Morrison and the American canon|Writing Black lives without explaining them to white readers.
2|Dostoevsky as the novelist of ideas|Crime and Punishment as an argument in fiction.
1|The rise of translated fiction|Han Kang, Geetanjali Shree and reading across languages.
1|Vaikom Muhammad Basheer and Malayalam literature|Humane, funny prose about prisons, love and ordinary people.
2|Why Shakespeare still matters 400 years on|Shakespeare is often credited with coining hundreds of words, but many were simply first recorded in his plays.
1|Premchand and Hindi realism|Premchand made peasants, debt and caste central subjects of Hindi and Urdu fiction in the early twentieth century.
2|The detective story from Poe to Byomkesh|Poe's Dupin came before Holmes, and Bengal's Byomkesh Bakshy followed.
3|James Joyce's Ulysses and the modernist novel|The novel follows one day in Dublin, 16 June 1904, now celebrated as Bloomsday.
2|Tagore, the Nobel and the world|Rabindranath Tagore became the first non-European to win the Nobel Prize in Literature in 1913.
2|Why we love dystopias|Dystopian fiction booms in anxious times. What does it give readers?
1|Children's books that grown-ups secretly love|The Little Prince is among the most translated books in the world.`,
art:`1|Why is modern architecture so controversial?|Brutalism, glass towers and what people actually like living with.
1|How did Japanese culture influence global design?|Wabi-sabi, Muji and the export of restraint.
2|Bauhaus: the school that designed modern life|Form follows function, and the furniture in your flat.
1|Why the Mona Lisa is so famous|A 1911 theft turned a painting into a celebrity.
2|Le Corbusier's Chandigarh|A city designed from scratch for a newly independent India.
1|How streetwear became luxury|Supreme, Virgil Abloh and the economics of hype.
2|The Bengal School and modern Indian art|Painting as a form of anti-colonial resistance.
1|Banksy and the economics of street art|A shredded painting that rose in value.
2|Why the Taj Mahal looks perfect|The Taj Mahal's minarets lean slightly outward, reportedly so they would fall away from the tomb.
1|How perspective changed painting|Brunelleschi's experiments in Florence in the early 1400s gave painters a geometry of depth.
2|Frida Kahlo: art, pain and myth|Kahlo painted many self-portraits, often from her bed after a bus accident.
3|Brutalism: ugly or misunderstood?|Brutalism's name comes from the French béton brut, raw concrete.
2|The art of the Ajanta caves|Painted in Buddhist caves around 2,000 years ago, they were rediscovered by a British officer in 1819.
2|Why some artworks sell for hundreds of millions|A painting attributed to Leonardo sold for about 450 million dollars in 2017.
1|The story of Indian truck art|Hand-painted trucks carry slogans such as 'Horn OK Please' across the subcontinent.`,
photo:`1|What actually makes a great photograph?|Light, composition, timing, and the harder question of meaning.
2|Henri Cartier-Bresson and the decisive moment|The instant when form and meaning line up.
2|How smartphone computational photography works|Your phone captures many frames in an instant and merges them into one image.
1|Raghu Rai and Indian photojournalism|Bhopal, Mother Teresa and decades of India in black and white.
1|Why film photography came back|Grain, scarcity, nostalgia and the cost of a roll.
2|The ethics of war photography|Documenting suffering, and the question of when to put the camera down.
2|How cinematographers use lenses to tell stories|Focal length, distortion and the anamorphic look.
1|The exposure triangle as a creative tool|Aperture, shutter and ISO as choices, not settings.
2|Steve McCurry's Afghan Girl and the ethics of the image|An iconic National Geographic cover raises questions about consent decades later.
1|The rule of thirds and when to break it|Placing a subject off-centre often makes a stronger picture, but not always.
2|Dorothea Lange's Migrant Mother|One photograph came to define the Great Depression, and its subject later spoke of mixed feelings.
3|Photography and truth: manipulation before Photoshop|Stalin's censors erased purged officials from photographs decades before digital editing.
2|Street photography and privacy|Laws on photographing people in public differ widely between countries.
2|Homai Vyarawalla, India's first woman photojournalist|She photographed India's journey to independence under the name Dalda 13.
1|Why golden hour light looks so good|Low sun gives warm colour and long shadows that flatter almost everything.`,
food:`1|How the chilli conquered India|A New World plant that arrived with Portuguese traders.
1|Why umami took a century to be accepted|Kikunae Ikeda, MSG and a panic with prejudice behind it.
1|The Maillard reaction|The chemistry of why browned food tastes so good.
1|How a tyre company created the Michelin Guide|Getting drivers on the road to sell more tyres.
1|Biryani's many lineages|Hyderabadi, Lucknowi, Kolkata and Malabar: one dish, many histories.
2|Why most restaurants fail|The claim that nine in ten restaurants fail in a year is a myth, but margins are thin and closures are common.
1|Coffee's journey from Ethiopia to filter kaapi|Coffee began in Ethiopia and Yemen; legend says Baba Budan brought seven beans to Karnataka, where South India's filter coffee grew.
2|Fermentation across cultures|Kimchi, idli batter, kombucha and the microbes we domesticated.
2|The history of tea in India|Indians drank little tea until the 20th century, when growers launched big campaigns to sell it at home.
1|Why Indian food uses so many spices|Researchers found Indian recipes tend to pair ingredients with few shared flavour compounds.
2|Street food and the economics of the thela|Street vendors feed millions and work in a legal grey zone.
3|The science of taste and smell|Much of what we call flavour comes from smell, not the tongue.
2|Sugar's history: from luxury to everywhere|Sugar was once a luxury spice and became a cheap staple through slavery and industry.
2|The rise of the cloud kitchen|Delivery apps made it possible to run a restaurant with no dining room.
1|Why spicy food is addictive|Capsaicin activates heat and pain receptors, and whether the body's response is addictive is debated.`,
travel:`1|Venice, overtourism and the sinking city|Day-tripper fees, flood barriers and a shrinking resident population in a city that attracts millions of visitors a year.
2|The Silk Road was never one road|A shifting network of routes, goods and ideas.
1|Why the Mercator map distorts the world|Greenland looks the size of Africa; it isn't close.
2|Bhutan's Gross National Happiness|Bhutan's Gross National Happiness is a policy framework with nine measured domains, and it coexists with real contradictions.
2|How Dubai was built|Oil money, ambition and the migrant labour behind the skyline.
1|Omotenashi and Japanese hospitality|Anticipating needs before they are expressed.
1|Iceland's tourism boom|A 2010 eruption, a currency crash and cheaper flights turned a small island into a tourism hotspot.
1|Why some countries drive on the left|Swords, horses, Napoleon and the British Empire.
2|Why the Maldives might disappear|Most Maldivian land lies about a metre above sea level, and the highest natural point is only a few metres up.
1|The Grand Trunk Road|One of Asia's oldest roads runs about 2,400 km from Bangladesh to Afghanistan.
2|How guidebooks shaped travel|Lonely Planet started in 1973 with a guide stapled together at a kitchen table.
2|Ladakh: a high desert under pressure|Tourism and climate change are transforming one of India's most fragile landscapes.
3|Borders that make no sense|Baarle-Hertog has Belgian enclaves within Dutch land and Dutch enclaves within those.
2|Why Japan's trains run on time|Shinkansen delays are measured in seconds, and staff use pointing and calling to avoid mistakes.
1|The world's most remote places|Tristan da Cunha is about 2,400 km from the nearest inhabited land.`,
net:`1|The life cycle of a meme|From niche joke to brand marketing to cringe.
2|Why Wikipedia works|An encyclopaedia anyone can edit that mostly stays accurate.
1|The creator economy and who actually gets paid|A few earn millions; most earn very little.
2|How Reddit communities govern themselves|Volunteer moderators, community rules and the API protest.
1|The Indian internet after Jio|Cheap data and how hundreds of millions came online at once.
1|Parasocial relationships|Feeling close to people who don't know you exist.
1|Doomscrolling and negativity bias|Why bad news travels faster and holds attention longer.
1|The dead internet theory|Bots, AI-generated content and how much of the web is still human.
2|How cancel culture works online|Online pile-ons can happen in hours. Who decides when they end?
1|The rise and fall of TikTok in India|India banned TikTok in 2020, and Instagram Reels and YouTube Shorts filled the gap.
2|Why misinformation spreads faster than truth|A large study of Twitter found false news spread farther and faster than true news.
2|The history of the emoji|The first widely used emoji set was designed in Japan in 1999 for mobile phones.
3|Content moderation and the people who do it|Moderators review graphic content so users don't have to, often for low pay.
2|Fandom culture from fan fiction to stan wars|Online fandoms organise, fundraise and sometimes harass on a huge scale.
1|The internet's oldest websites|The first website, at CERN, went online in 1991 and has been restored.`,
law:`2|The right to be forgotten|Can you erase your past from search results?
2|Should corporations have rights like people?|Corporate personhood and the Citizens United ruling.
2|The Puttaswamy judgment and privacy in India|How privacy became a fundamental right.
2|Peter Singer and the case for animal rights|Peter Singer's 1975 book Animal Liberation argued that species alone is not a reason to ignore suffering.
2|Who is liable when an AI causes harm?|Product liability, negligence and autonomous systems.
2|Plea bargaining and its hidden costs|Most criminal cases in the United States never reach trial.
1|The Nuremberg trials and following orders|The founding of international criminal law.
2|Gig workers: employees or contractors?|Uber, Swiggy and the fight over labour rights on platforms.
2|How the Indian Supreme Court became so powerful|Public interest litigation let anyone petition the court on behalf of others.
1|Why juries exist, and why India abolished them|The Nanavati case of 1959 is often linked to the end of jury trials in India.
2|Copyright and the public domain|Mickey Mouse's first version entered the US public domain in 2024.
3|The death penalty debate|More than two-thirds of the world's countries have abolished the death penalty in law or practice.
2|Section 377 and the road to Navtej Johar|In 2018 the Supreme Court decriminalised consensual same-sex relations in India.
2|Can you patent life?|Courts have had to decide whether genes, seeds and modified organisms can be owned.
1|The presumption of innocence|The idea that you are innocent until proven guilty is older than modern courts.`,
lang:`1|Why English spelling is so chaotic|The Great Vowel Shift, printers and borrowed words.
2|Does language shape how we think?|The Sapir-Whorf hypothesis and what experiments actually show.
1|Hinglish and code-switching|Mixing languages as identity, class marker and convenience.
2|How languages die and how they come back|Hebrew's revival and the race to save endangered tongues.
1|Why some accents carry prestige|Linguistic discrimination and who gets to sound correct.
2|The Dravidian language family|Tamil, Malayalam, Telugu, Kannada and a lineage separate from Sanskrit.
2|How babies learn language|Innate grammar or statistical learning?
1|The rhetoric of great speeches|Ethos, pathos, logos and the rule of three.
2|Why Sanskrit fascinates linguists|Comparing Sanskrit with Greek and Latin helped prove the Indo-European language family.
1|How emoji became a language, or didn't|Linguists debate whether emoji have grammar or just add tone.
2|The politics of Hindi as a national language|Tamil Nadu's anti-Hindi agitations shaped India's language policy.
3|Why some languages have no words for left and right|Some Aboriginal languages use compass directions instead of left and right.
2|How slang is born and dies|Slang often starts in small groups and dies when it goes mainstream.
2|Endangered scripts and the fight to digitise them|Many scripts still lack full support on phones and computers.
1|The surprising origins of everyday words|Shampoo comes from the Hindi champo, and many other English words come from Indian languages.`,
eco:`2|Carbon offsets: do they work?|Credits for forests that were never at risk.
1|Why India's cities flood every monsoon|Encroached lakes, blocked drains, paved ground and intense rain.
1|The Western Ghats as a biodiversity hotspot|A mountain range older than the Himalayas, under pressure.
1|Wolves in Yellowstone and the idea of rewilding|How one predator changed rivers, a contested story.
2|Climate justice: who should pay?|Historical emissions, loss and damage, and fairness between nations.
1|The plastic recycling myth|Why only a small fraction of plastic is ever recycled.
1|Why bees matter|Pollination, colony collapse and the food on your plate.
2|Nuclear power's image problem|Chernobyl and Fukushima fears against low-carbon reality.
2|Why the Amazon may be nearing a tipping point|Scientists warn parts of the Amazon could shift from rainforest towards savanna.
1|How Chipko started a movement|In the 1970s villagers in the Himalayas hugged trees to stop them being cut.
2|Coral bleaching and the Great Barrier Reef|Mass bleaching events have become more frequent as oceans warm.
3|Geoengineering: hacking the climate|Some scientists propose reflecting sunlight to cool the planet. Should we?
2|Why India's tiger numbers rose|India's official tiger estimate rose from 1,411 in 2006 to 3,682 in 2022, more than doubling.
2|Fast fashion's environmental cost|The fashion industry is a major water user and source of textile waste.
1|The ozone hole: an environmental success story|The Montreal Protocol is one of the few global environmental treaties that clearly worked.`,
odd:`1|The dancing plague of 1518|Hundreds of people in Strasbourg danced for days, and some may have died.
1|The Voynich manuscript|An illustrated book in a script nobody has ever read.
1|The Great Emu War|When the Australian army fought birds and lost.
1|Roopkund, the skeleton lake|Hundreds of skeletons in a Himalayan lake, from different centuries.
1|The Tunguska event|An explosion in 1908 that flattened 80 million trees.
1|Tulip mania|Was the first famous bubble really a bubble?
1|Phineas Gage and the iron rod|A railway foreman survived a spike through his skull and changed neuroscience.
1|The Svalbard Global Seed Vault|A backup of the world's crops buried in Arctic permafrost.
2|The Mary Celeste|A ship found sailing with no one aboard in 1872 has fuelled theories ever since.
1|The Cottingley Fairies|Two girls fooled many people, including Arthur Conan Doyle, with photos of fairies.
2|The Taos Hum and mysterious sounds|Some residents of Taos, New Mexico, report a low hum others cannot hear.
2|The Baghdad Battery|An ancient clay jar has been claimed as a battery. What was it really?
1|Why there's a town called Boring that is twinned with Dull|Boring in Oregon and Dull in Scotland became twin towns in 2012.
3|The Antikythera mechanism|A Greek device from over 2,000 years ago predicted eclipses with bronze gears.
2|The Kerala red rain|In 2001 parts of Kerala saw rain coloured red, and scientists argued over why.
2|D. B. Cooper and the only unsolved US airline hijacking|In 1971 a man parachuted from a plane with 200,000 dollars and vanished.
2|The Dyatlov Pass incident|Nine hikers died in the Ural Mountains in 1959, and the explanations kept changing.`,
math:`1|Why zero was a revolutionary idea|Brahmagupta wrote rules for calculating with zero in 628 CE.
2|The Monty Hall problem and why intuition fails|When a famous columnist explained it correctly in 1990, thousands of readers wrote in to say she was wrong.
2|Ramanujan: the man who knew infinity|A clerk in Madras sent theorems to a Cambridge mathematician, who said they must be true because no one could invent them.
2|What is infinity, and are some infinities bigger?|Georg Cantor proved there are more real numbers than whole numbers, and some people hated him for it.
3|Gödel's incompleteness theorems|Gödel proved that any consistent system rich enough for arithmetic contains true statements it cannot prove.
1|The golden ratio: beauty or myth?|Claims that the golden ratio is everywhere in art and nature are mostly exaggerated.
2|How statistics can lie|Simpson's paradox shows a trend can reverse when data are combined.
2|The birthday paradox|In a room of 23 people, there's a better than even chance two share a birthday.
3|The Riemann hypothesis and the million-dollar problems|A question about prime numbers from 1859 still carries a 1 million dollar prize.
2|Game theory and the prisoner's dilemma|Two people acting rationally can both end up worse off.
1|Vedic mathematics: tricks or tradition?|A 1965 book of fast mental arithmetic tricks was branded Vedic, though scholars dispute its link to the Vedas.
2|Fermat's Last Theorem and the 358-year hunt|Fermat claimed a proof that didn't fit in the margin, and Andrew Wiles finally proved it in the 1990s.
2|Why prime numbers keep the internet secure|Much online security rested on the difficulty of factoring huge numbers, though elliptic curves now do much of the work.
1|The Konigsberg bridges and the birth of graph theory|Euler showed in 1736 that no walk could cross each of the city's seven bridges exactly once.
3|Chaos theory and the butterfly effect|Edward Lorenz found that rounding a number slightly changed his weather simulation completely.`,
eng:`1|How do aeroplanes stay in the air?|The school explanation of lift, where air over the top must rejoin air underneath, is wrong; the real story is subtler.
2|How the Chenab bridge was built|The world's highest railway arch bridge stands about 359 m above the Chenab river in Jammu and Kashmir.
2|Why skyscrapers don't fall over in the wind|Taipei 101 has a 660-tonne steel ball that swings to counter the building's sway.
1|How a refrigerator moves heat|A fridge doesn't make cold, it pumps heat out of the box.
2|The engineering of the Roman aqueducts|The aqueduct to Nîmes fell only about 12 m over 50 km, yet water flowed all the way.
2|How lithium-ion batteries work and why they catch fire|The 2019 Nobel Prize in Chemistry went to three pioneers of the lithium-ion battery.
3|Why bridges collapse|The Tacoma Narrows Bridge twisted itself apart in 1940 in winds of only about 40 mph, all caught on film.
1|How a stepwell works|Stepwells let people in dry regions reach water as the water table rose and fell with the seasons.
2|How mobile networks pass you from tower to tower|Your phone hands over between cell towers many times on a single journey.
2|The Panama Canal's locks|Ships are lifted about 26 m above sea level using water fed from an artificial lake.
3|How nuclear reactors work, and how they fail|Chernobyl and Fukushima failed for very different reasons.
2|Why concrete is the most used building material|Concrete is the most used material on earth after water, and cement is a major source of CO2.
1|How a mechanical watch keeps time|A balance wheel ticks back and forth several times a second, without batteries.
2|The engineering of the Konkan Railway|The Konkan Railway runs through about 90 tunnels and over 2,000 bridges along India's west coast.
2|How 3D printing builds things layer by layer|3D printers now print houses, rocket engines and replacement joints.`,
media:`2|How news became a business of attention|Online news is shaped by clicks, which changes what gets covered and how.
1|Hicky's Bengal Gazette and the birth of the Indian press|India's first newspaper, launched in 1780, was shut down within two years after attacking the Governor-General.
2|Fact-checking and its limits|Fact-checks often reach fewer people than the claims they correct.
2|Why trust in the media is falling|Surveys show trust in news has fallen in many countries, but not everywhere equally.
3|Who owns the news?|A handful of companies control a large share of media in many countries.
2|Doordarshan and the TV that united India|The Ramayana serial in 1987 emptied streets across India on Sunday mornings.
1|How a photo becomes news|Editors choose a handful of images from thousands, and that shapes what we remember.
2|The rise of podcasts|Podcasts went from niche to mainstream after Serial in 2014.
2|Propaganda versus persuasion|Where does advertising end and propaganda begin?
3|Investigative journalism that changed history|Reporting by the Washington Post and others on Watergate helped drive Richard Nixon to resign in 1974.
2|Why headlines are written the way they are|Headline writers use tricks to make you click, and some cross into misleading.
1|Radio in rural India|All India Radio once reached almost the entire country, and community radio still matters.
2|Satire as news: from Punch to The Onion|Satire can inform as well as mock, and some people mistake it for real news.
2|Press freedom around the world|Press freedom indices rank countries by how freely journalists can work.
2|The 24-hour news cycle|Rolling news began with CNN in 1980 and changed what counts as news.`,
city:`2|Why some cities are walkable and others aren't|Walkability depends on design choices made decades ago.
1|How Mumbai's dabbawalas deliver lunch|Around 5,000 dabbawalas deliver about 200,000 lunchboxes a day with very few errors.
2|The slum question: Dharavi and urban informality|Dharavi is a large informal settlement in Mumbai, home to dense housing and many small businesses such as leather, pottery and recycling.
2|Why cities have traffic jams|Building more roads often brings more traffic, a pattern called induced demand.
3|Gentrification: who benefits?|Neighbourhoods change, rents rise and long-time residents are pushed out.
2|Navi Mumbai and the planned city that took decades to fill|Planned in the 1970s to take pressure off Mumbai, it took decades to attract the people it was built for.
2|The fifteen-minute city|Paris promoted the idea of having daily needs within 15 minutes on foot or by bike.
2|How metros transform cities|Delhi's metro changed how millions commute and where they choose to live.
2|Why some cities have no skyscrapers|Paris and Washington DC limit building heights for historic and aesthetic reasons.
3|Smart cities: promise and reality|India's Smart Cities Mission funded 100 cities. What changed?
1|The history of the public park|Public parks were once radical, opening green space to everyone.
2|Urban heat islands|Cities can be several degrees hotter than the countryside around them.
2|The rise of megacities|In 2025 the UN named Jakarta the world's largest city, pushing Tokyo to third, using a new way of measuring cities.
2|How Singapore solved housing|Most Singaporeans live in public housing built by the state.
1|Why old cities have winding streets|Many old street patterns grew organically, while grids were laid out by planners, though some medieval towns were also deliberately planned.`,
myth:`2|The Ramayana's many versions|There are hundreds of tellings of the Ramayana across Asia, each with differences.
1|Greek myths that shaped English words|Words such as panic, echo and tantalise come from Greek mythology.
2|Why every culture has a flood myth|Stories of a great flood appear from Mesopotamia to India to the Americas.
3|The historical Buddha|Scholars debate what can be known about the life of Siddhartha Gautama.
2|Norse mythology and its modern revival|Thor and Odin went from Viking belief to Marvel blockbusters.
2|Sufism and the music of devotion|Sufi poets such as Rumi and qawwali singers made mystical love popular.
1|The Hero's Journey: one story told a thousand ways|Joseph Campbell's monomyth influenced Star Wars and much of Hollywood.
2|Zoroastrianism and the Parsis|One of the world's oldest religions survives with a small community in India.
3|Why religions have dietary rules|From halal to kosher to Jain diets, religions shape what people eat.
2|The Mahabharata's Karna and the tragic hero|Karna is loyal, generous and doomed, and many readers find him the most human character.
2|Egyptian gods and the afterlife|Ancient Egyptians believed the heart was weighed against a feather after death.
1|Folk tales: the Jataka and Panchatantra|Indian animal fables travelled to Persia, Arabia and Europe.
2|Sikhism and the idea of langar|Sikh gurdwaras serve free meals to anyone, the Golden Temple to tens of thousands a day.
2|Why we believe in ghosts|Ghost beliefs persist across cultures, even among people who are not religious.
3|The Dead Sea Scrolls|Ancient Jewish texts found in caves in the 1940s changed biblical scholarship.`,
fashion:`2|How jeans became the world's uniform|Denim went from miners' workwear to a global symbol of rebellion and then comfort.
1|The saree: one garment, a hundred drapes|India has many regional ways of draping a saree.
2|Why fashion repeats itself|Trends often return after a generation or so, though the twenty-year rule is a rule of thumb, not a law.
2|Khadi: the fabric of a freedom struggle|Gandhi made hand-spun khadi a symbol of self-reliance.
3|The economics of a luxury handbag|Luxury brands sometimes destroyed unsold goods to protect exclusivity.
2|Sneaker culture and resale|Limited-edition sneakers can resell for many times their retail price.
1|Why men stopped wearing heels|High heels were worn by European men in the 1600s, Louis XIV among them, before becoming mainly a women's fashion.
2|Sabyasachi and Indian bridal couture|Indian bridal wear became one of the biggest segments of the fashion market.
2|Coco Chanel and the little black dress|Chanel helped turn black from a colour of mourning into everyday elegance.
3|The garment workers behind cheap clothes|The Rana Plaza collapse in Bangladesh in 2013 killed more than 1,100 people.
2|How colour trends are decided|Pantone names a colour of the year every December, but who actually decides colour trends is disputed.
1|The history of the turban|Turbans carry religious, regional and social meaning across South Asia and beyond.
2|Uniforms and the psychology of dress|Clothes shape how others judge us, and possibly how we think, though the research on the second point is disputed.
2|Thrift, vintage and the second-hand boom|Second-hand clothing is a fast-growing part of fashion resale, and much of the world's discarded clothing is exported.
2|Why the tie survived|The necktie traces back to Croatian soldiers in the 1600s, and the word cravat may come from Croat.`,
vgame:`2|How Nintendo saved video games|After the 1983 crash, Nintendo's NES revived the home console market.
1|Why Tetris is so addictive|A Soviet programmer created Tetris in 1984, and it became one of the best-selling games ever.
2|Esports goes mainstream|Esports tournaments now fill stadiums and offer multimillion-dollar prize pools.
2|The economics of free-to-play games|Many free games make most of their money from a small share of players.
3|Do violent video games cause violence?|Research finds small short-term links to aggression but no clear evidence that violent games cause real-world violence.
2|Minecraft and the power of sandbox play|Minecraft became one of the best-selling video games of all time.
1|The story of Pac-Man|Pac-Man was designed to appeal to more than young men, and its creator was inspired by a pizza with a slice missing.
2|Indian gaming: from Ludo King to BGMI|India's mobile gaming boom made it one of the world's biggest gaming markets by players.
3|Loot boxes and the gambling debate|Some countries have treated paid loot boxes as gambling.
2|Why video game music is so memorable|Game composers had to make tunes that stayed pleasant across hours of looping.
2|Speedrunning: breaking games for fun|Speedrunners find glitches to finish games in minutes, and raise money for charity.
1|How Pokémon became the biggest media franchise|Pokémon began as a Game Boy game in 1996 and grew into a global empire.
2|Games as art: the debate|Film critic Roger Ebert argued games could never be art, and players disagreed.
2|How game designers keep you playing|Reward schedules borrowed from psychology keep players coming back.
3|The ethics of crunch in game development|Game studios are known for long unpaid overtime before release.`
};
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'');
const slug=s=>norm(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64).replace(/-+$/,'')||'topic';
const SEEDS=[];
for(const [cat,txt] of Object.entries(SEED)){for(const line of txt.trim().split('\n')){const [d,title,hook]=line.split('|').map(s=>s.trim());SEEDS.push({id:slug(title),cat,title,diff:+d||2,hook,src:'seed'})}}
const SEEDMAP=Object.fromEntries(SEEDS.map(t=>[t.id,t]));
const STOP=new Set('the a an of and or in on to for why how what does do did is are was were be with from into its it as at by this that their his her who when which actually really modern new so than then them they has have had not no vs versus about after before still most more'.split(' '));
const toks=s=>new Set(norm(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)).map(w=>w.length>4?w.replace(/(ies|es|s|ing|ed)$/,''):w));
function similar(a,b){const A=toks(a),B=toks(b);if(!A.size||!B.size)return false;let i=0;for(const w of A)if(B.has(w))i++;const j=i/(A.size+B.size-i),o=i/Math.min(A.size,B.size);return j>=.5||(Math.min(A.size,B.size)>=3&&o>=.8)}
const DEF_LENS='Where a topic involves contested values, make sure the perspectives of workers, consumers and affected communities are represented, with respect for human rights, while still testing every argument fairly.';
const fresh=()=>({v:2,settings:{revisions:true,lowWater:25,lens:DEF_LENS,lensOn:true,theme:'system',ai:{provider:'',model:''}},secrets:{},profile:{name:'',email:''},pool:[],meta:{created:now(),lastCats:[],drawn:0,erasedAt:0},activeId:null,records:{},savedAt:0});
let S=fresh();
const UI={shownId:null,viewId:null,lib:{q:'',cat:'',st:'all'},exportText:'',empty:false,sheet:null,aiDraft:{p:'gemini',key:'',models:null,model:'',busy:false,err:''}};
const ST={mode:'connecting',loaded:false,loadFailed:false,saveState:'',err:'',ai:false,aiState:'off',storage:null,invite:false};
const recs=()=>Object.values(S.records);
const taken=r=>r.state==='accepted';
function status(r){if(r.state==='later')return 'later';if(r.state==='skipped')return 'skipped';if(r.learntAt)return 'learnt';if(r.reflectedAt||r.discussedAt)return 'reflected';if(r.researchedAt)return 'awaiting';if(r.state==='presented')return 'shown';return 'researching'}
const ST_LABEL={later:'Read later',shown:'Shown, not taken',researching:'In research',awaiting:'Ready to reflect',reflected:'Reflected',learnt:'Learnt',skipped:'Skipped'};
const elapsed=r=>{const t=r.timer||{};return (t.acc||0)+(t.run?Math.min(Math.max(0,now()-t.run),CAP):0)};
const researchMs=r=>(r.minutes!=null&&r.minutes!=='')?Math.max(0,+r.minutes)*MIN:elapsed(r);
const lastTouch=r=>Math.max(r.presentedAt||0,r.acceptedAt||0,r.startedAt||0,r.researchedAt||0,r.discussedAt||0,r.learntAt||0,r.touchedAt||0);
function doneAt(r){if(!r.learntAt)return 0;if(r.studied){const [y,m,d]=r.studied.split('-').map(Number);if(y&&m&&d)return new Date(y,m-1,d,12).getTime()}return r.learntAt}
const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,90}$/.test(id);
const validTopic=t=>t&&typeof t.title==='string'&&t.title.length>3&&CAT[t.cat]&&validId(t.id);
function normRec(r){r=clone(r);const t=r.timer&&typeof r.timer==='object'?r.timer:{};r.timer={acc:+t.acc||0,run:t.run||null};
 if(r.timer.run&&now()-r.timer.run>CAP){r.timer.acc+=CAP;r.timer.run=null;r.capped=true}
 r.refl=Object.assign({learned:'',surprising:'',convo:'',explain:''},r.refl||{});r.notes=r.notes||'';
 r.revisions=Array.isArray(r.revisions)?r.revisions:[];r.revisits=Array.isArray(r.revisits)?r.revisits:[];r.links=Array.isArray(r.links)?r.links:[];if(r.research&&r.research.state!=='done'&&r.research.state!=='error')r.research=null;
 r.state=['presented','accepted','skipped','later'].includes(r.state)?r.state:'accepted';r.confidence=+r.confidence||0;
 r.topic.diff=+r.topic.diff||2;return r}
function applyCore(c){if(!c)return;S.v=2;S.settings=Object.assign(fresh().settings,c.settings||{});S.settings.ai=Object.assign({provider:'',model:''},S.settings.ai||{});S.secrets=Object.assign({},c.secrets||{});S.profile=Object.assign({name:'',email:''},c.profile||{});S.pool=Array.isArray(c.pool)?c.pool.filter(validTopic):[];S.meta=Object.assign(fresh().meta,c.meta||{});S.activeId=c.activeId||null;S.savedAt=+c.savedAt||0}
function newRec(t){return {id:t.id,tags:(t.tags||[]).slice(0,5),topic:{id:t.id,cat:t.cat,title:t.title,diff:t.diff,hook:t.hook||'',src:t.src||'seed',batchId:t.batchId,part:t.part,related:t.related,wiki:t.wiki||''},state:'presented',presentedAt:now(),timer:{acc:0,run:null},notes:'',refl:{learned:'',surprising:'',convo:'',explain:''},confidence:0,revisions:[],revisits:[],links:[]}}

/* ---------- Saving: guest (this browser) or account (encrypted vault, synced) ---------- */
const GK='omnivore:v2:state', LK='omnivore:v1:';
const ACC={on:false,key:null,raw:null,version:0,dirty:false,saving:false,timer:null,lastSync:0,signedOut:false,remember:true,pulling:false,retry:0};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function persist(){if(!ST.loaded||ST.loadFailed)return;S.savedAt=now();ACC.dirty=true;clearTimeout(ACC.timer);ACC.timer=setTimeout(saveNow,ACC.on?1200:400);setStore('saving')}
const persistRec=r=>{r.touchedAt=now();persist()};
async function flush(){clearTimeout(ACC.timer);await saveNow()}
function saveGuest(){try{localStorage.setItem(GK,JSON.stringify(S));ACC.dirty=false;setStore('saved')}catch(e){ST.err=e&&e.name==='QuotaExceededError'?'This browser’s storage is full. Export a backup, then remove old notes.':'This browser won’t let OMNIVORE save. Private browsing can do this.';setStore('error')}}
function loadGuest(){
 try{const raw=localStorage.getItem(GK);if(raw){const o=JSON.parse(raw);applyCore(o);for(const r of Object.values(o.records||{}))if(r&&validTopic(r.topic))S.records[r.id]=normRec(r);return true}}catch(e){}
 // Data from the earlier single-file version on this browser.
 try{const c=localStorage.getItem(LK+'core');let found=false;if(c){applyCore(JSON.parse(c));found=true}
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LK+'r:')){try{const r=JSON.parse(localStorage.getItem(k));if(r&&validTopic(r.topic)){S.records[r.id]=normRec(r);found=true}}catch(e){}}}
  if(found){saveGuest();return true}}catch(e){}
 return false}
function clearGuest(){try{localStorage.removeItem(GK);const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LK))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(e){}}

async function saveNow(){
 if(!ACC.dirty)return;
 if(!ACC.on){saveGuest();return}
 if(ACC.saving){ACC.again=true;return}
 ACC.saving=true;setStore('saving');
 try{
  const box=await C.seal(S,ACC.key);
  await C.devSet('cache',{box,version:ACC.version,dirty:true,at:now()}).catch(()=>{});
  if(ACC.signedOut||!navigator.onLine){setStore('offline');return}
  for(let attempt=0;attempt<4;attempt++){
   const v=attempt?await C.seal(S,ACC.key):box;const res=await api('PUT','/api/vault',{base:ACC.version,vault:v});
   if(res.ok){ACC.version=res.version;ACC.dirty=false;ACC.lastSync=now();ACC.retry=0;await C.devSet('cache',{box:await C.seal(S,ACC.key),version:ACC.version,dirty:false,at:now()}).catch(()=>{});setStore('saved');return}
   if(res.code==='conflict'){await pull(true);continue}
   if(res.code==='signed_out'){ACC.signedOut=true;setStore('offline');banner();return}
   if(res.code==='network'){setStore('offline');retrySoon();return}
   ST.err=res.message||'Saving failed.';setStore('error');retrySoon();return}
 }catch(e){ST.err='Encrypting your data failed. Reload the page.';setStore('error')}
 finally{ACC.saving=false;if(ACC.again){ACC.again=false;if(ACC.dirty)setTimeout(saveNow,300)}}}
function retrySoon(){ACC.retry=Math.min(6,ACC.retry+1);clearTimeout(ACC.rt);ACC.rt=setTimeout(()=>{if(ACC.dirty)saveNow()},1500*2**ACC.retry)}

/** Fetch the server copy. With merge=true, fold local unsynced changes into it. */
async function pull(merge){
 if(!ACC.on||ACC.signedOut||ACC.pulling)return;ACC.pulling=true;
 try{const res=await api('GET','/api/vault?since='+(merge?0:ACC.version));
  if(!res.ok){if(res.code==='signed_out'){ACC.signedOut=true;banner();setStore('offline')}return}
  if(res.unchanged||!res.vault)return;
  const remote=await C.open(res.vault,ACC.key);
  const next=ACC.dirty?mergeStates(snapshot(),remote):remote;
  loadState(next);ACC.version=res.version;
  await C.devSet('cache',{box:await C.seal(S,ACC.key),version:ACC.version,dirty:ACC.dirty,at:now()}).catch(()=>{});
  render()}
 catch(e){}finally{ACC.pulling=false}}
const snapshot=()=>clone(S);
function loadState(o){const n=fresh();S=n;applyCore(o);for(const r of Object.values(o.records||{}))if(r&&validTopic(r.topic))S.records[r.id]=normRec(r);syncAI()}
/** Union of two copies of the data: the newer copy of each topic wins; settings follow the newer copy. */
function mergeStates(a,b){
 const newer=(a.savedAt||0)>=(b.savedAt||0)?a:b,older=newer===a?b:a,out=clone(newer);
 const cut=Math.max(a.meta?.erasedAt||0,b.meta?.erasedAt||0);out.meta=Object.assign({},older.meta,newer.meta,{erasedAt:cut,drawn:Math.max(a.meta?.drawn||0,b.meta?.drawn||0)});
 out.records={};for(const src of [older,newer])for(const [id,r] of Object.entries(src.records||{})){if(!r||lastTouch(r)<cut)continue;const o=out.records[id];if(!o||lastTouch(r)>=lastTouch(o))out.records[id]=r}
 const pool=new Map();for(const t of [...(older.pool||[]),...(newer.pool||[])])if(t&&!out.records[t.id])pool.set(t.id,t);out.pool=[...pool.values()];
 out.secrets=Object.assign({},older.secrets||{},newer.secrets||{});out.profile=Object.assign({},older.profile||{},newer.profile||{});
 out.savedAt=Math.max(a.savedAt||0,b.savedAt||0);return out}

/* ---------- Talking to our two endpoints ---------- */
async function api(method,url,data){
 try{const res=await fetch(url,{method,headers:Object.assign({'X-Omni':'1'},data?{'Content-Type':'application/json'}:{}),body:data?JSON.stringify(data):undefined,credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer'});
  let j={};try{j=await res.json()}catch(e){}
  if(res.ok)return Object.assign({ok:true},j);
  return Object.assign({ok:false,status:res.status,code:j.code||'http_'+res.status,message:j.message||'The server didn’t accept that.'},j,{ok:false})}
 catch(e){return {ok:false,code:'network',message:'You seem to be offline. Try again when you’re connected.'}}}

/* ---------- Accounts ---------- */
async function storeDevice(){if(ACC.remember){await C.devSet('dek',ACC.key);await C.devSet('who',{v:1})}}
async function startAccount(key,raw,version,remember){ACC.on=true;ACC.key=key;ACC.raw=raw;ACC.version=version;ACC.signedOut=false;ACC.remember=remember!==false;ST.mode='account';await C.devClear().catch(()=>{});await storeDevice().catch(()=>{})}
async function doRegister({name,email,pass,invite}){
 const k=await C.fromPassphrase(email,pass),code=C.newRecoveryCode(),rk=await C.fromRecovery(code),{raw,key}=await C.newVaultKey();
 const prevProfile=S.profile;S.profile={name:name.trim().slice(0,80),email:C.normEmail(email)};S.savedAt=now();
 const body={action:'register',lid:k.id,ah:k.auth,rid:rk.id,rh:rk.auth,wp:await C.wrapKey(raw,k.wrap),wr:await C.wrapKey(raw,rk.wrap),vault:await C.seal(S,key),invite:invite||''};
 const res=await api('POST','/api/auth',body);
 if(!res.ok){S.profile=prevProfile;return res}
 await startAccount(key,raw,res.version||1,true);clearGuest();ACC.dirty=false;
 await C.devSet('cache',{box:body.vault,version:ACC.version,dirty:false,at:now()}).catch(()=>{});
 setStore('saved');return {ok:true,code}}
async function doLogin({email,pass,remember,addGuest}){
 const k=await C.fromPassphrase(email,pass);
 const res=await api('POST','/api/auth',{action:'login',lid:k.id,ah:k.auth});if(!res.ok)return res;
 const {raw,key}=await C.unwrapKey(res.wp,k.wrap);const remote=res.vault?await C.open(res.vault,key):fresh();
 const local=snapshot();const keepLocal=ACC.on||addGuest;
 await startAccount(key,raw,res.version,remember);
 loadState(keepLocal&&Object.keys(local.records||{}).length?mergeStates(local,remote):remote);
 if(!S.profile.email)S.profile.email=C.normEmail(email);
 ACC.dirty=keepLocal&&Object.keys(local.records||{}).length>0;if(addGuest)clearGuest();
 await C.devSet('cache',{box:await C.seal(S,ACC.key),version:ACC.version,dirty:ACC.dirty,at:now()}).catch(()=>{});
 if(ACC.dirty)saveNow();setStore('saved');banner();return {ok:true}}
async function doRecoverFetch(code){
 const rk=await C.fromRecovery(code);const res=await api('POST','/api/auth',{action:'recover',rid:rk.id,rh:rk.auth});if(!res.ok)return res;
 const {raw,key}=await C.unwrapKey(res.wr,rk.wrap);const data=res.vault?await C.open(res.vault,key):fresh();
 return {ok:true,rk,raw,key,data,version:res.version}}
async function doRekey(rec,email,pass){
 const k=await C.fromPassphrase(email,pass);
 const res=await api('POST','/api/auth',{action:'rekey',rid:rec.rk.id,rh:rec.rk.auth,lid:k.id,ah:k.auth,wp:await C.wrapKey(rec.raw,k.wrap)});if(!res.ok)return res;
 await startAccount(rec.key,rec.raw,rec.version,true);loadState(rec.data);S.profile.email=C.normEmail(email);persist();return {ok:true}}
async function doChange(email,oldPass,newEmail,newPass){
 const k0=await C.fromPassphrase(email,oldPass);const me=await api('POST','/api/auth',{action:'me'});if(!me.ok)return me;
 let raw;try{raw=(await C.unwrapKey(me.wp,k0.wrap)).raw}catch(e){return {ok:false,message:'Your current passphrase isn’t right.'}}
 const k1=await C.fromPassphrase(newEmail,newPass);
 const res=await api('POST','/api/auth',{action:'change',oldAh:k0.auth,lid:k1.id,ah:k1.auth,wp:await C.wrapKey(raw,k1.wrap)});if(!res.ok)return res;
 S.profile.email=C.normEmail(newEmail);persist();return {ok:true}}
async function doLogout(all){await flush().catch(()=>{});await api('POST','/api/auth',{action:all?'logout-all':'logout'});await endLocal()}
async function endLocal(){ACC.on=false;ACC.key=null;ACC.raw=null;ACC.version=0;ACC.dirty=false;ACC.signedOut=false;ST.mode='guest';await C.devClear().catch(()=>{});S=fresh();UI.shownId=null;syncAI();setStore('saved');banner();location.hash='home';render()}
async function doDelete(pass){const k=await C.fromPassphrase(S.profile.email,pass);const res=await api('POST','/api/auth',{action:'delete',ah:k.auth});if(!res.ok)return res;await endLocal();clearGuest();return {ok:true}}

/* ---------- Sync status ---------- */
function setStore(s){if(s)ST.saveState=s;const el=$('#store');if(!el)return;let t,c='';
 if(ST.loadFailed){t='Not saving';c='warn'}
 else if(ST.saveState==='error'){t='Save failed';c='warn'}
 else if(ACC.on){t=ACC.signedOut?'Sign in to sync':ST.saveState==='offline'?'Saved here, will sync':ST.saveState==='saving'?'Encrypting':'Encrypted and synced';c=ACC.signedOut||ST.saveState==='offline'?'warn':'ok'}
 else{t=ST.saveState==='saving'?'Saving':'Saved in this browser';c='guest'}
 el.textContent=t;el.className='store '+c;el.title=ACC.on?'Your data is encrypted on this device before it is uploaded.':'Create an account to keep your notes safe across devices.'}

/* ---------- AI ---------- */
const aiCfg=()=>S.settings.ai||(S.settings.ai={provider:'',model:''});
function syncAI(){const c=aiCfg();ST.ai=!!(c.provider&&c.model&&(S.secrets||{})[c.provider]&&PROVIDERS[c.provider]);ST.aiState=ST.ai?'ready':'off'}
const aiName=()=>{const c=aiCfg();return c.provider&&PROVIDERS[c.provider]?PROVIDERS[c.provider].name:'AI'};
const genBusy=new Set(),aiBusy=new Set();let refilling=false;
const aiWait=async()=>{};
async function ask(prompt,tier='fast'){const out=await askTier(prompt,tier,tier==='fast'?'quick':'normal');return parseJSON(out)}
const aiMsg=e=>e&&e.message&&e.code?e.message:'The AI couldn’t answer just now. Try again.';

/* ---------- Weekly catalogue: approved batches are static files in /topics ---------- */
const CATALOG={batches:{},index:{},approved:[],apSet:new Set(),byId:{},briefs:{}};
function rebuildCatalog(){const ap=[],by={};for(const bid of Object.keys(CATALOG.batches)){for(const t of CATALOG.index[bid]||[]){by[t.id]=t;ap.push(t)}}CATALOG.approved=ap;CATALOG.apSet=new Set(ap.map(t=>t.id));CATALOG.byId=by}
async function getJSON(u,fixed){const r=await fetch(u,{cache:fixed?'default':'no-cache',credentials:'omit'});if(!r.ok)throw new Error(r.status);return r.json()}
async function loadCatalog(){try{const m=await getJSON('/topics/manifest.json');const list=(Array.isArray(m.batches)?m.batches:[]).filter(b=>b&&validId(b.id));
 for(const b of list)CATALOG.batches[b.id]=Object.assign({},b,{status:'approved'});
 await Promise.all(list.map(async b=>{try{const j=await getJSON(`/topics/${b.id}/topics.json`,true);CATALOG.index[b.id]=(Array.isArray(j.topics)?j.topics:[]).map(t=>({id:t.id,cat:t.cat,title:str(t.title,160),diff:[1,2,3].includes(+t.diff)?+t.diff:2,hook:str(t.hook,260),related:Array.isArray(t.related)?t.related.filter(validId).slice(0,4):[],tags:strs(t.tags,5,40),wiki:str(t.wiki,120),src:'batch',batchId:b.id})).filter(validTopic)}catch(e){}}));
 rebuildCatalog();if(ST.loaded)render()}catch(e){}}
async function fetchBrief(t){if(!t.batchId||!CATALOG.batches[t.batchId])return null;let b=CATALOG.briefs[t.batchId];
 if(!b){try{b=CATALOG.briefs[t.batchId]=(await getJSON(`/topics/${t.batchId}/briefs.json`,true)).briefs||{}}catch(e){return null}}
 const x=b[t.id];return x?cleanPack(x,t,'research'):null}
const topicById=id=>(S.records[id]&&S.records[id].topic)||SEEDMAP[id]||CATALOG.byId[id]||S.pool.find(t=>t.id===id)||null;
const inDiscovery=id=>!!(SEEDMAP[id]||CATALOG.apSet.has(id)||S.pool.some(t=>t.id===id));
function downloadFile(name,text,type){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
const lensLine=()=>S.settings.lensOn&&S.settings.lens?'- Perspective: '+S.settings.lens:'';
const str=(x,n=400)=>typeof x==='string'?x.trim().slice(0,n):'';
const strs=(a,max,n)=>Array.isArray(a)?a.map(x=>str(x,n)).filter(Boolean).slice(0,max):[];
function cleanPack(v,t,by='claude'){v=v&&typeof v==='object'?v:{};const p={why:str(v.why,900)||t.hook,questions:strs(v.questions,5,700),objectives:strs(v.objectives,4,200),
 searches:(Array.isArray(v.searches)?v.searches:[]).map(s=>({q:str(s&&s.q,120),where:s&&s.where==='youtube'?'youtube':'google'})).filter(s=>s.q).slice(0,5),
 terms:(Array.isArray(v.terms)?v.terms:[]).map(x=>({term:str(x&&x.term,60),hint:str(x&&x.hint,120)})).filter(x=>x.term).slice(0,7),
 sources:(Array.isArray(v.sources)?v.sources:[]).map(x=>typeof x==='string'?{label:str(x,240)}:{label:str(x&&(x.label||x.title),240),url:(x&&typeof x.url==='string'&&/^https:\/\//.test(x.url))?x.url.slice(0,500):'',date:str(x&&x.date,40)}).filter(x=>x.label).slice(0,4),contemporary:!!v.contemporary,dateNote:str(v.dateNote,300),by,at:now()};
 if(p.questions.length<3)return offlinePack(t);return p}
function offlinePack(t){const q=t.title.replace(/\?$/,'');return {offline:true,why:t.hook,at:now(),
 questions:[`What is the core idea or event behind "${q}", and when and where did it become important?`,`What mechanism, evidence or chain of events best explains it? Find one concrete case.`,`Who disagrees with the usual account, and what is their strongest argument?`,`Where does this show up today, in India and elsewhere, and why does it still matter?`],
 objectives:['Explain the idea in two minutes without notes','Give one concrete example and one counter-argument','State your own view and what would change it'],
 searches:[{q:q,where:'google'},{q:q+' explained',where:'youtube'},{q:q+' criticism',where:'google'},{q:q+' history',where:'google'}],
 terms:[],sources:['An encyclopaedia overview for the timeline and key names','A long-form explainer from a reputable newspaper or magazine','A lecture or talk by a recognised academic in the field'],contemporary:false,dateNote:''}}
/* Library packs: every catalogue topic ships with researched, checked content in /packs/<id>.json.
   They load in milliseconds, are cached for offline use and need no AI. */
const PACKS={};
async function libPack(id){if(id in PACKS)return PACKS[id];if(!validId(id))return null;
 try{const x=await fetch('/packs/'+id+'.json',{credentials:'omit'});PACKS[id]=x.ok?await x.json():null}catch(e){return null}return PACKS[id]}
function applyLibrary(r,p){if(!p||!S.records[r.id])return false;
 const pk=cleanPack(p,r.topic,'library');if(!pk.offline)r.pack=pk;
 const tg=cleanTags(p.tags);if(tg.length)r.tags=tg;if(Array.isArray(p.patterns))r.patAI=p.patterns.filter(x=>PAT[x]).slice(0,3);
 r.facts=strs(p.facts,3,240);if(p.wiki)r.topic.wiki=str(p.wiki,120);
 if(Array.isArray(p.materials)&&p.overview&&!packDone(r))applyPack(r,p,{by:'OMNIVORE library',library:true,at:p.at});else persistRec(r);return true}
async function genPack(r,force){
 const lib=await libPack(r.id);if(lib&&applyLibrary(r,lib)&&!force){prepTopic(r,true);render();return}
 if(r.topic.batchId&&(!r.pack||!CATALOG.briefs[r.topic.batchId])){genBusy.add(r.id);const bp=await fetchBrief(r.topic);genBusy.delete(r.id);if(bp&&!r.pack)r.pack=bp}
 if(r.topic.batchId&&!packDone(r)){const raw=CATALOG.briefs[r.topic.batchId]&&CATALOG.briefs[r.topic.batchId][r.id];if(raw&&Array.isArray(raw.materials)&&raw.overview)applyPack(r,raw,{by:'OMNIVORE library',library:true,at:(CATALOG.batches[r.topic.batchId]||{}).createdAt})}
 if(!r.pack)r.pack=offlinePack(r.topic);
 if(force&&ST.ai){r.research=null;UI.landed=null;runDeep(r,true)}
 persistRec(r);prepTopic(r,true);render()}
function knownTitles(){const a=SEEDS.map(t=>t.title);for(const t of S.pool)a.push(t.title);for(const l of Object.values(CATALOG.index))for(const t of l)a.push(t.title);for(const r of recs())if(r.topic.src!=='seed')a.push(r.topic.title);return a}
async function refill(n,manual){if(refilling)return;await aiWait();if(!ST.ai){if(manual)toast(aiMsg({code:'unavailable'}));return}
 refilling=true;if(route()==='home')renderHome();if(route()==='settings')render();
 const ex=explored(),least=CATS.map(c=>c[0]).sort((a,b)=>ex[a]-ex[b]).slice(0,10).map(k=>CAT[k]);const known=knownTitles();
 const prompt=`Generate ${n} new, original general-knowledge topics for a curious adult who wants to become an exceptionally well-rounded conversationalist. Each topic must be researchable in 30 minutes yet intellectually meaningful.

Categories (key: name): ${CATS.map(([k,v])=>k+': '+v).join('; ')}
Favour these less-explored categories: ${least.join(', ')}. Spread the set across at least 8 categories.
Mix timeless foundations, contemporary debates, cultural phenomena, less commonly discussed subjects, surprising historical stories, and topics that connect two unrelated disciplines. Balance Indian and international subjects.
Never use generic titles like "Introduction to X". Phrase each title as a specific question or a precisely framed subject.

Do not repeat or closely paraphrase any of these existing topics:
${known.join('\n')}

Reply with only a JSON array: [{"cat":"key","title":"...","diff":1,"hook":"one sentence of at most 20 words on why it is interesting"}] where diff is 1 (accessible), 2 (intermediate) or 3 (demanding).`;
 try{const arr=await ask(prompt,'main');let added=0;const ids=new Set([...SEEDS.map(t=>t.id),...S.pool.map(t=>t.id),...Object.keys(S.records)]);
  for(const x of Array.isArray(arr)?arr:[]){const title=str(x&&x.title,140),cat=x&&x.cat;if(!CAT[cat]||title.length<8)continue;if(known.some(k=>similar(k,title)))continue;
   let id='g-'+slug(title),i=2;while(ids.has(id))id='g-'+slug(title).slice(0,58)+'-'+(i++);ids.add(id);
   S.pool.push({id,cat,title,diff:[1,2,3].includes(+x.diff)?+x.diff:2,hook:str(x.hook,200),src:'ai',addedAt:now()});known.push(title);added++}
  persist('core');if(manual||!unseen().length)toast(added?`${added} new topics added to the pool.`:'The AI only suggested topics you already have. Try again.')}
 catch(e){if(manual)toast(aiMsg(e))}
 finally{refilling=false;render()}}
function cardPrompt(r){const t=r.topic,p=r.pack||{},f=r.refl;return `Build a compact knowledge card for a learner, using ONLY the learner's own material below. Do not add facts, names, numbers or examples that are not in that material. Where the material does not support a field, return an empty string or an empty array. Tidy the wording but keep their meaning. The closing question may be newly phrased, but it must follow from their material.

Topic: ${t.title}
Questions they investigated (context only, do not answer them): ${(p.questions||[]).join(' | ')}
Terms from their brief (include one only if their material uses or explains it): ${(p.terms||[]).map(x=>x.term).join(', ')}

LEARNER'S MATERIAL
Research notes: ${r.notes||'(none)'}
Most important thing learned: ${f.learned||'(none)'}
Most surprising insight: ${f.surprising||'(none)'}
Something to bring up in conversation: ${f.convo||'(none)'}
Their own explanation: ${f.explain||'(none)'}

Reply with only JSON: {"idea":"the fundamental idea in 1 or 2 sentences","takeaways":["up to 3 memorable takeaways"],"terms":[{"term":"...","meaning":"..."}],"fact":"one interesting fact or example from the material","observation":"one useful conversational observation","question":"one question that could open a deeper discussion"}`}
const hasMaterial=r=>!!(r.notes.trim()||Object.values(r.refl).some(v=>String(v).trim()));
function localCard(r){const f=r.refl,notes=r.notes.trim(),firsts=notes.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(s=>s.length>12);const low=(notes+' '+Object.values(f).join(' ')).toLowerCase();
 return {by:'local',at:now(),idea:f.explain.trim()||f.learned.trim()||firsts[0]||'',takeaways:[f.learned,f.surprising,...firsts.slice(0,3)].map(s=>String(s).trim()).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3),
  terms:((r.pack&&r.pack.terms)||[]).filter(x=>low.includes(x.term.toLowerCase())).map(x=>({term:x.term,meaning:''})),fact:f.surprising.trim(),observation:f.convo.trim(),question:''}}
async function buildCard(r){if(!hasMaterial(r)){toast('Add a few notes or reflections first; the card is built only from what you wrote.');return}await aiWait();
 if(!ST.ai){r.card=localCard(r);persistRec(r);render();return}
 const k='card:'+r.id;if(aiBusy.has(k))return;aiBusy.add(k);render();
 try{const v=await ask(cardPrompt(r));r.card={by:'ai',at:now(),idea:str(v&&v.idea,500),takeaways:strs(v&&v.takeaways,3,300),terms:(Array.isArray(v&&v.terms)?v.terms:[]).map(x=>({term:str(x&&x.term,60),meaning:str(x&&x.meaning,200)})).filter(x=>x.term).slice(0,6),fact:str(v&&v.fact,400),observation:str(v&&v.observation,400),question:str(v&&v.question,300)}}
 catch(e){r.card=localCard(r);toast(aiMsg(e)+' Built the card from your notes instead.')}
 finally{aiBusy.delete(k);persistRec(r);render()}}
async function getFeedback(r){const text=(r.refl.explain||r.refl.learned).trim();if(text.length<40){toast('Write at least a few sentences in "Explain it in your own words" first.');return}
 const k='fb:'+r.id;if(aiBusy.has(k))return;aiBusy.add(k);render();
 try{const v=await ask(`You are a demanding but fair tutor. Assess this learner's explanation of the topic "${r.topic.title}". Judge factual accuracy (name specific errors or doubtful claims, and say plainly where you are unsure), depth (what important part is missing), and clarity. Be specific and brief. No praise padding.

Their explanation: ${text}
Their research notes, for context: ${r.notes||'(none)'}

Reply with only JSON: {"verdict":"one line","accuracy":"2 to 4 sentences","depth":"2 to 4 sentences","clarity":"1 to 3 sentences","fixes":["up to 4 concrete improvements"]}`);
  r.feedback={at:now(),verdict:str(v&&v.verdict,300),accuracy:str(v&&v.accuracy,900),depth:str(v&&v.depth,900),clarity:str(v&&v.clarity,600),fixes:strs(v&&v.fixes,4,300)};persistRec(r)}
 catch(e){toast(aiMsg(e))}finally{aiBusy.delete(k);render()}}
/* ---------- Reflect ---------- */
function quizPrompt(r){const t=r.topic,p=r.pack||{};return `Write a 5-question multiple-choice check for someone who has just spent 30 minutes researching "${t.title}" (${CAT[t.cat]}).
Base it on well-established knowledge of the topic and on the learner's notes below. Where a note looks wrong, include a question that exposes the misconception.
Mix: 2 questions on the core ideas, 1 on a key example or case, 1 on the strongest criticism or alternative view, 1 that applies the idea to a new situation.
Each question has 4 options with exactly one correct answer and plausible wrong answers. No trick questions, no exact-date or exact-number trivia unless it is central, nothing you are unsure of.
Also write "challenge": one strong objection a well-informed sceptic would raise against the mainstream view, in at most 2 sentences, for the learner to answer.

Context: ${t.hook}
Research questions: ${(p.questions||[]).join(' | ')}
Learner's notes: ${r.notes.trim()||'(none)'}
Learner's own summary: ${(r.refl.learned+' '+r.refl.explain).trim()||'(none)'}

Reply with only JSON: {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"why":"1 or 2 sentences"}],"challenge":"..."}`}
async function makeQuiz(r){const k='quiz:'+r.id;if(aiBusy.has(k))return;await aiWait();if(!ST.ai){toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);render();
 try{const v=await ask(quizPrompt(r));const qs=[];
  for(const x of (Array.isArray(v&&v.questions)?v.questions:[])){const opts=strs(x&&x.options,4,240),a=+(x&&x.answer);if(opts.length!==4||!(a>=0&&a<4)||!str(x&&x.q))continue;
   const o=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]]}qs.push({q:str(x.q,500),options:o.map(i=>opts[i]),answer:o.indexOf(a),why:str(x.why,600),pick:null})}
  if(qs.length<3)throw {code:'invalid_json'};r.quiz={at:now(),qs:qs.slice(0,5),challenge:str(v.challenge,600)};persistRec(r)}
 catch(e){toast(aiMsg(e))}finally{aiBusy.delete(k);render()}}
async function judgeChallenge(r,chal){const rep=(r.challengeReply||'').trim();if(rep.length<20){toast('Write a few sentences in reply first.');return}const k='chal:'+r.id;if(aiBusy.has(k))return;await aiWait();if(!ST.ai){toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);render();
 try{const v=await ask(`A learner who researched "${r.topic.title}" was given this objection: "${chal}"
Their reply: "${rep}"
In at most 4 sentences, say what the reply gets right, what it misses or gets wrong, and the single strongest point they could add. Be direct and fair. Do not invent facts; say plainly if you are unsure.
Reply with only JSON: {"verdict":"...","add":"the strongest point to add, in one sentence"}`);
  r.challengeVerdict={at:now(),verdict:str(v&&v.verdict,900),add:str(v&&v.add,400)};if(!r.reflectedAt)r.reflectedAt=now();persistRec(r)}
 catch(e){toast(aiMsg(e))}finally{aiBusy.delete(k);render()}}
const challengeFor=r=>(r.quiz&&r.quiz.challenge)||((r.pack&&r.pack.questions)||[]).find(q=>/critic|counter|oppos|alternative|disagree/i.test(q))||'What is the strongest argument against the usual account of this topic, and how would you answer it?';

/* ---------- Discovery engine ---------- */
function unseen(){const out=[];for(const t of SEEDS)if(!S.records[t.id])out.push(t);for(const t of S.pool)if(!S.records[t.id])out.push(t);for(const t of CATALOG.approved)if(!S.records[t.id])out.push(t);return out}
function explored(){const c={};for(const [k] of CATS)c[k]=0;for(const r of recs())if(taken(r))c[r.topic.cat]=(c[r.topic.cat]||0)+1;return c}
// Read later: saved topics rejoin the draw once a few other topics have been shown. Each saved topic
// has a base chance, raised for recent saves (half-life 5 days) and lowered each time it is passed again.
const LATER={gap:3,base:.12,max:.45,half:5*DAY};
function laterOnes(only){const d=S.meta.drawn||0;return recs().filter(r=>r.state==='later'&&d-(r.laterDraw||0)>=LATER.gap&&(!only||(typeof only==='function'?only(r.topic):r.topic.cat===only)))}
function laterWeight(r){return (.5+Math.pow(.5,(now()-(r.laterAt||0))/LATER.half))/(1+(r.laterPasses||0))}
function pickLater(only,poolSize){const L=laterOnes(only);if(!L.length)return null;
 const w=L.map(laterWeight),tot=w.reduce((a,b)=>a+b,0);const chance=poolSize?Math.min(LATER.max,LATER.base*tot):1;if(rnd()>chance)return null;
 let x=tot*rnd(),i=0;for(;i<L.length-1;i++){x-=w[i];if(x<=0)break}return L[i]}
function pick(only){const pool=unseen().filter(t=>!only||(typeof only==='function'?only(t):t.cat===only));const lr=pickLater(only,pool.length);if(lr)return lr.topic;if(!pool.length)return null;const by={};for(const t of pool)(by[t.cat]=by[t.cat]||[]).push(t);
 const ex=explored(),last=S.meta.lastCats||[],cats=Object.keys(by);
 const w=cats.map(c=>{let x=Math.sqrt(by[c].length)/Math.pow(1+ex[c],1.2);if(typeof only!=='string'&&cats.length>1){if(c===last[0])x*=.05;else if(c===last[1]||c===last[2])x*=.35}return x});
 let s=w.reduce((a,b)=>a+b,0)*rnd(),i=0;for(;i<cats.length-1;i++){s-=w[i];if(s<=0)break}
 const list=by[cats[i]];return list[Math.floor(rnd()*list.length)]}
function toLater(r,again){r.state='later';r.fromLater=false;if(!again||!r.laterAt)r.laterAt=now();r.laterDraw=S.meta.drawn||0;if(again)r.laterPasses=(r.laterPasses||0)+1;else r.laterPasses=0;S.meta.passStreak=0;persistRec(r)}
function present(t){const old=S.records[t.id];if(old&&old.state==='later'){old.state='presented';old.resurfacedAt=now();old.fromLater=true;S.meta.lastCats=[t.cat,...(S.meta.lastCats||[])].slice(0,6);S.meta.drawn=(S.meta.drawn||0)+1;persistRec(old);persist('core');return old}const r=newRec(t);S.records[t.id]=r;S.pool=S.pool.filter(p=>p.id!==t.id);S.meta.lastCats=[t.cat,...(S.meta.lastCats||[])].slice(0,6);S.meta.drawn=(S.meta.drawn||0)+1;persistRec(r);persist('core');return r}
const tag=(t,c='')=>`<span class="tag ${c}">${esc(t)}</span>`;
const catTag=k=>`<span class="tag"><i class="zd zd-${ZONE[k]||'B'}"></i>${esc(CAT[k]||k)}</span>`;
const stTag=s=>tag(ST_LABEL[s],s);
const clockText=r=>{const ms=elapsed(r),s=Math.floor(ms/1000);return Math.floor(s/60)+':'+pad2(s%60)};
function currentRec(){const a=S.records[S.activeId];if(a&&taken(a)&&!a.learntAt)return a;return recs().filter(r=>taken(r)&&!r.learntAt).sort((a,b)=>lastTouch(b)-lastTouch(a))[0]||null}
function dueList(){if(!S.settings.revisions)return [];const out=[];for(const r of recs()){if(!r.learntAt)continue;const k=r.revisions.length;if(k>=REV.length)continue;const at=r.learntAt+REV[k]*DAY;if(at<=now())out.push({r,k,at})}return out.sort((a,b)=>a.at-b.at)}
function stats(){const all=recs(),tk=all.filter(taken),lt=all.filter(r=>r.learntAt);const ex=explored();
 const d=new Date();const wk=new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7)).getTime();const mo=new Date(d.getFullYear(),d.getMonth(),1).getTime();
 return {explored:tk.length,learnt:lt.length,ms:tk.reduce((a,r)=>a+researchMs(r),0),cats:Object.values(ex).filter(Boolean).length,week:lt.filter(r=>doneAt(r)>=wk).length,month:lt.filter(r=>doneAt(r)>=mo).length,ex,wk}}
function rowHTML(r){const st=status(r);return `<li><button class="row" data-act="entry" data-id="${esc(r.id)}"><span class="rthumb z${ZONE[r.topic.cat]||'B'}">${motif(r.topic,{size:'thumb'})}</span><strong>${esc(r.topic.title)}</strong><span class="rt">${esc(fdate(lastTouch(r)))}${taken(r)&&researchMs(r)?'<br>'+fmin(researchMs(r)):''}</span><span class="meta">${stTag(st)}${catTag(r.topic.cat)}${r.confidence?tag('Confidence '+r.confidence+'/5'):''}</span></button></li>`}
function threadsHTML(r){const rel=(r.topic.related||[]).filter(id=>id!==r.id).map(id=>({id,t:topicById(id)})).filter(x=>x.t&&(S.records[x.id]||inDiscovery(x.id)));if(!rel.length)return '';
 return `<section><h2>Threads to follow</h2><ul class="thr">${rel.map(x=>`<li><span>${esc(x.t.title)}</span>${S.records[x.id]?`<button class="btn sm" data-act="entry" data-id="${esc(x.id)}">Open</button>`:`<button class="btn sm" data-act="takeid" data-id="${esc(x.id)}">Take this next</button>`}</li>`).join('')}</ul></section>`}
function cardHTML(c,t){if(!c)return '';return `<article class="kcard"><h3>${esc(t.title)}</h3>${c.idea?`<p class="idea">${esc(c.idea)}</p>`:''}
 ${c.takeaways&&c.takeaways.length?`<h4>Three things to remember</h4><ol>${c.takeaways.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
 ${c.terms&&c.terms.length?`<h4>Terms</h4><p>${c.terms.map(x=>`<strong>${esc(x.term)}</strong>${x.meaning?': '+esc(x.meaning):''}`).join('<br>')}</p>`:''}
 ${c.fact?`<h4>A fact or example</h4><p>${esc(c.fact)}</p>`:''}${c.observation?`<h4>Something to say</h4><p>${esc(c.observation)}</p>`:''}${c.question?`<h4>A question to go deeper</h4><p>${esc(c.question)}</p>`:''}
 <p class="mute small" style="margin-top:16px">${c.by==='claude'||c.by==='ai'?'Written by AI from your notes only':'Assembled from your own notes'}, ${esc(fdate(c.at))}.</p></article>`}
function fbHTML(f){if(!f)return '';return `<div class="fb"><p><strong>${esc(f.verdict)}</strong></p>${f.accuracy?`<h4>Accuracy</h4><p>${esc(f.accuracy)}</p>`:''}${f.depth?`<h4>Depth</h4><p>${esc(f.depth)}</p>`:''}${f.clarity?`<h4>Clarity</h4><p>${esc(f.clarity)}</p>`:''}${f.fixes&&f.fixes.length?`<h4>Improve it</h4><ul class="plain">${f.fixes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p class="mute small">${esc(fdate(f.at))}</p></div>`}
const CONF=['','Shaky','Partial','Decent','Solid','Could teach it'];
function vWrap(){const r=S.records[S.activeId];if(!r)return vSession();const t=r.topic,f=r.refl,cb=aiBusy.has('card:'+r.id),fb=aiBusy.has('fb:'+r.id);
 const ta=(k,l,ph)=>`<div><label class="lab" for="f-${k}">${l}</label><textarea id="f-${k}" data-f="refl.${k}" rows="3" placeholder="${ph}">${esc(f[k])}</textarea></div>`;
 return `<div class="wrap pad">${r.learntAt?nextHTML(r):''}<a class="back" href="#session">← Back to the session</a><h1 style="font-size:clamp(30px,4vw,48px);max-width:24ch;margin-bottom:12px">${esc(t.title)}</h1><div class="tags">${catTag(t.cat)}${stTag(status(r))}</div>
 <div class="wrapg"><form class="refl" data-noform>
  <div class="two"><div><label class="lab" for="f-min">Time spent researching</label><span class="inl"><input id="f-min" type="number" inputmode="numeric" min="0" max="900" data-f="minutes" value="${Math.round(researchMs(r)/MIN)}"><span>minutes</span></span></div>
  <div><label class="lab" for="f-date">Date studied</label><input id="f-date" type="date" data-f="studied" value="${esc(r.studied||ymd(now()))}"></div></div>
  ${ta('learned','The most important thing I learned','In a sentence or two.')}
  ${ta('surprising','The most surprising or interesting insight','What made you go "huh".')}
  ${ta('convo','One thing I could bring up in a conversation','An observation or question for friends.')}
  ${ta('explain','Explain it in your own words (optional)','Used for AI feedback and your knowledge card.')}
  <div><span class="lab">How confident are you?</span><div class="conf">${[1,2,3,4,5].map(n=>`<button type="button" data-act="conf" data-n="${n}" aria-pressed="${r.confidence===n}" aria-label="Confidence ${n}">${n}</button>`).join('')}<span class="mute small">${r.confidence?CONF[r.confidence]:'Optional'}</span></div></div>
  <div class="marks"><button type="button" class="btn ${r.reflectedAt?'on':''}" data-act="reflected" aria-pressed="${!!r.reflectedAt}">${r.reflectedAt?'Reflected ✓ '+esc(fdate(r.reflectedAt)):'Mark as reflected'}</button><button type="button" class="btn ${r.learntAt?'on':'pri'}" data-act="learnt" aria-pressed="${!!r.learntAt}">${r.learntAt?'Learnt ✓ '+esc(fdate(r.learntAt)):'Mark as learnt'}</button></div>
  <p class="mute small" style="margin:0">Every field is optional and saves as you type. Press a mark again to undo it.</p></form>
 <div class="wside"><div>${r.card?cardHTML(r.card,t):`<div class="panel"><h2 style="font-size:22px;margin-bottom:8px">Knowledge card</h2><p class="mute" style="margin:0 0 12px">Built from your notes and reflections only, never from things you didn't write. It is made automatically when you mark the topic learnt.</p></div>`}
  <p style="margin-top:12px"><button class="btn sm" data-act="card" ${cb?'disabled':''}>${cb?'Building…':r.card?'Rebuild the card':'Build the card now'}</button></p></div>
  <div class="panel"><h2 style="font-size:22px;margin-bottom:8px">Feedback on your explanation</h2>${r.feedback?fbHTML(r.feedback):`<p class="mute" style="margin:0 0 12px">Your AI checks your own-words explanation for accuracy, depth and clarity.</p>`}
  ${ST.ai?`<button class="btn sm" data-act="feedback" ${fb?'disabled':''}>${fb?'Reading…':r.feedback?'Ask again':'Ask for feedback'}</button>`:aiNudge('feedback')}</div></div></div></div>`}
function vLibrary(){const L=UI.lib,all=recs().sort((a,b)=>lastTouch(b)-lastTouch(a));const cnt={all:all.length};for(const r of all){const s=status(r);cnt[s]=(cnt[s]||0)+1}
 const q=L.q.trim().toLowerCase();const list=all.filter(r=>(L.st==='all'||status(r)===L.st)&&(!L.cat||r.topic.cat===L.cat)&&(!q||[r.topic.title,r.topic.hook,r.notes,...Object.values(r.refl)].join(' ').toLowerCase().includes(q)));
 const sts=['all','later','shown','researching','awaiting','reflected','learnt','skipped'];
 return `<div class="wrap pad">${libTabs('library')}<h1 style="font-size:clamp(34px,4vw,50px)">My Library</h1><p class="mute" style="margin:10px 0 0">Every topic you have been shown, kept permanently. Open one to read your notes or revisit it.</p>
 <div class="ctrls"><input id="lib-q" type="search" data-f="lib-q" placeholder="Search titles, notes and reflections" value="${esc(L.q)}" aria-label="Search library"><select id="lib-cat" data-f="lib-cat" aria-label="Filter by subject"><option value="">All subjects</option>${CATS.map(([k,n])=>`<option value="${k}" ${L.cat===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div>
 <div class="chips">${sts.map(s=>`<button class="chip" data-act="libst" data-v="${s}" aria-pressed="${L.st===s}">${s==='all'?'All':ST_LABEL[s]}<em>${cnt[s]||0}</em></button>`).join('')}</div>
 ${list.length?`<ul class="list">${list.map(rowHTML).join('')}</ul>`:`<p class="empty">${all.length?'Nothing matches these filters.':'Your library fills up as you draw topics.'}</p>`}</div>`}
function vEntry(){const r=S.records[UI.viewId];if(!r)return vLibrary();const t=r.topic,st=status(r),p=r.pack;
 const act=st==='later'?`<button class="btn pri" data-act="takerec" data-id="${esc(r.id)}">Take this topic now</button><button class="btn" data-act="unlater" data-id="${esc(r.id)}">Remove from read later</button>`
  :st==='shown'||st==='skipped'?`<button class="btn pri" data-act="takerec" data-id="${esc(r.id)}">Take this topic now</button><button class="btn" data-act="later" data-id="${esc(r.id)}">Read later</button>`
  :st==='learnt'?`<button class="btn pri" data-act="revisit" data-id="${esc(r.id)}">Revisit this topic</button><button class="btn" data-act="reflect" data-id="${esc(r.id)}">Edit reflections</button>`
  :`<button class="btn pri" data-act="cont" data-id="${esc(r.id)}">Continue the session</button><button class="btn" data-act="reflect" data-id="${esc(r.id)}">Record what I learnt</button>`;
 const d=(l,v)=>v?`<div><span>${l}</span><b>${esc(v)}</b></div>`:'';const f=r.refl;
 return `<div class="wrap pad"><a class="back" href="#library">← My Library</a><h1 style="font-size:clamp(30px,4vw,48px);max-width:24ch;margin-bottom:12px">${esc(t.title)}</h1><div class="tags">${stTag(st)}${catTag(t.cat)}${tag(DIFF[t.diff])}${t.src==='ai'?tag('AI suggested'):''}</div>
 <p class="lede">${esc(t.hook)}</p>
 <div class="dates">${d('First shown',fdate(r.presentedAt))}${d('Saved for later',st==='later'?fdate(r.laterAt):'')}${d('Taken',fdate(r.acceptedAt))}${d('Research time',taken(r)&&researchMs(r)?fmin(researchMs(r)):'')}${d('Reflected',fdate(r.reflectedAt||r.discussedAt))}${d('Quiz',r.quiz&&r.quiz.score!=null?r.quiz.score+' of '+r.quiz.qs.length:'')}${d('Learnt',fdate(r.learntAt))}${d('Confidence',r.confidence?r.confidence+'/5, '+CONF[r.confidence]:'')}${d('Revisits',r.revisits.length?String(r.revisits.length):'')}</div>
 <div class="acts">${act}</div>
 <div class="cols" style="margin-top:34px"><div>${r.card?cardHTML(r.card,t):''}
  ${[['The most important thing I learned',f.learned],['Most surprising insight',f.surprising],['To bring up in conversation',f.convo],['In my own words',f.explain]].filter(x=>x[1]).map(x=>`<div class="sec" style="margin-top:26px"><h2 style="font-size:20px;margin-bottom:6px">${x[0]}</h2><p style="margin:0;white-space:pre-wrap">${esc(x[1])}</p></div>`).join('')}
  ${r.links.length?`<div class="sec" style="margin-top:26px"><h2 style="font-size:20px;margin-bottom:6px">Connections I made</h2><ul class="links">${r.links.map(l=>`<li><strong>${esc(l.title)}</strong><span>${esc(l.note)}</span></li>`).join('')}</ul></div>`:''}
  ${r.notes?`<div class="sec" style="margin-top:26px"><h2 style="font-size:20px;margin-bottom:6px">Research notes</h2><p style="margin:0;white-space:pre-wrap">${esc(r.notes)}</p></div>`:''}
  ${!r.card&&!r.notes&&!Object.values(f).some(Boolean)?`<p class="empty">No notes on this topic yet.</p>`:''}</div>
 <div>${p&&p.questions?`<div class="panel"><h2 style="font-size:20px;margin-bottom:10px">The research questions</h2><ol class="plain">${p.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></div>`:''}${r.feedback?`<div class="panel" style="margin-top:14px"><h2 style="font-size:20px;margin-bottom:6px">AI feedback</h2>${fbHTML(r.feedback)}</div>`:''}</div></div></div>`}
function vInsights(sub){const s=stats(),tab=sub||UI.insTab||'shape';UI.insTab=tab;const tk=recs().filter(taken);
 const mins={},cnt={};for(const r of tk){const k=r.topic.cat;mins[k]=(mins[k]||0)+researchMs(r)/MIN;cnt[k]=(cnt[k]||0)+1}
 const order=['L','B','R'].flatMap(z=>CATS.filter(([k])=>(ZONE[k]||'B')===z).map(([k])=>k));
 const wt=k=>(mins[k]||0)+(cnt[k]||0)*10,maxM=Math.max(1,...order.map(wt)),avg=tk.length?Math.round(tk.reduce((a,r)=>a+researchMs(r),0)/MIN/tk.length):0;
 const ratio=s.explored/Math.max(1,s.cats),deepest=order.slice().sort((a,b)=>(mins[b]||0)-(mins[a]||0))[0];
 const persona=s.explored<3?['Still forming','Two or three more topics and your shape appears.']
  :ratio>=2.5?['Diver',`You go deep: ${ratio.toFixed(1)} topics per subject. Deepest so far: ${SHORT[deepest]||CAT[deepest]}.`]
  :(s.cats>=8&&ratio<1.6)?['Explorer',`You range wide: ${s.cats} subjects across ${s.explored} topics.`]
  :['Both, depending on the day','Depth when something grabs you, breadth when nothing does. A strong mix.'];
 const T=[['shape','Shape'],['rhythm','Rhythm'],['map','Map'],['queue','Queue'],['traits','Traits']];
 const due=dueList(),aw=recs().filter(r=>status(r)==='awaiting');
 const badge={queue:due.length+aw.length,traits:Object.keys(S.meta.traits||{}).length};
 let pane='';
 if(tab==='shape'){const C=170,R0=58,R1=150,n=order.length;
  const spokes=order.map((k,i)=>{const a=(i/n)*Math.PI*2-Math.PI/2,l=R0+(R1-R0)*Math.sqrt(wt(k)/maxM),z=(ZONE[k]||'B').toLowerCase(),x0=C+Math.cos(a)*R0,y0=C+Math.sin(a)*R0,x1=C+Math.cos(a)*R1,y1=C+Math.sin(a)*R1,x2=C+Math.cos(a)*l,y2=C+Math.sin(a)*l;
   return `<g><title>${esc(CAT[k])}: ${cnt[k]||0} topic${cnt[k]===1?'':'s'}, ${Math.round(mins[k]||0)} min</title><line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" class="wh-track"/>${cnt[k]?`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="wh-sp z-${z}" style="stroke-width:${(3+Math.min(cnt[k],6)*1.3).toFixed(1)}px"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" class="wh-dot z-${z}"/>`:''}</g>`}).join('');
  const top=order.filter(k=>cnt[k]).sort((a,b)=>(mins[b]||0)-(mins[a]||0)).slice(0,4);
  pane=`<div class="ins-grid shape"><figure class="card wheel"><svg viewBox="0 0 340 340" role="img" aria-label="Time spent in each of the 26 subjects">${spokes}<circle cx="${C}" cy="${C}" r="${R0-8}" class="wh-core"/><text x="${C}" y="${C-4}" text-anchor="middle" class="wh-big">${s.cats}/${CATS.length}</text><text x="${C}" y="${C+18}" text-anchor="middle" class="wh-small">subjects</text></svg>
   <figcaption><span><i class="zd zd-L"></i>Analytic</span><span><i class="zd zd-B"></i>Bridge</span><span><i class="zd zd-R"></i>Expressive</span><span class="mute">Length is time and topics; thickness is topics.</span></figcaption></figure>
   <div class="card persona"><small>Your shape</small><h2>${esc(persona[0])}</h2><p>${esc(persona[1])}</p>
   <div class="bd"><div><span>Breadth</span><i style="--v:${Math.round(100*s.cats/CATS.length)}%"></i><b>${s.cats} subject${s.cats===1?'':'s'}</b></div><div><span>Depth</span><i style="--v:${Math.min(100,Math.round(avg/1.2))}%"></i><b>${avg} min per topic</b></div></div>
   ${top.length?`<h3>Where your time goes</h3><ol class="toplist">${top.map(k=>`<li><i class="zd zd-${ZONE[k]||'B'}"></i><span>${esc(SHORT[k]||CAT[k])}</span><b>${fmin((mins[k]||0)*MIN)}</b></li>`).join('')}</ol>`:''}</div>
   <div class="card kpis"><div class="fg"><b>${s.explored}</b><span>explored</span></div><div class="fg"><b>${s.learnt}</b><span>learnt</span></div><div class="fg"><b>${fmin(s.ms)}</b><span>researching</span></div><div class="fg"><b>${allDiary().length}</b><span>sources logged</span></div></div></div>`}
 else if(tab==='rhythm'){const day={},hours=new Array(24).fill(0);
  for(const r of tk){const d=r.studied||ymd(r.acceptedAt||r.presentedAt);day[d]=(day[d]||0)+researchMs(r)/MIN;const h=new Date(r.startedAt||r.acceptedAt||r.presentedAt).getHours();hours[h]++}
  for(const e of allDiary())day[e.date]=(day[e.date]||0)+(e.minutes||0)*.2;
  const today=new Date();today.setHours(12,0,0,0);const start=new Date(today.getTime()-(17*7+((today.getDay()+6)%7))*DAY);
  const cells=[];for(let i=0;i<18*7;i++){const d=new Date(start.getTime()+i*DAY),k=ymd(d.getTime()),m=day[k]||0,lv=m<=0?0:m<20?1:m<45?2:m<90?3:4;cells.push(d>today?'<i class="hm-x"></i>':`<i class="hm l${lv}" title="${d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}: ${Math.round(m)} min"></i>`)}
  let streak=0;for(let d=new Date(today);;d=new Date(d.getTime()-DAY)){if(day[ymd(d.getTime())])streak++;else if(ymd(d.getTime())!==ymd(today.getTime()))break;if(streak>400)break}
  const hm=Math.max(1,...hours),peak=hours.indexOf(Math.max(...hours)),C=110;
  const ring=hours.map((v,h)=>{const a=h/24*Math.PI*2-Math.PI/2,l=44+50*v/hm;return `<line x1="${(C+Math.cos(a)*40).toFixed(1)}" y1="${(C+Math.sin(a)*40).toFixed(1)}" x2="${(C+Math.cos(a)*l).toFixed(1)}" y2="${(C+Math.sin(a)*l).toFixed(1)}" class="rg ${h===peak&&v?'pk':''}"><title>${h}:00, ${v} topic${v===1?'':'s'}</title></line>`}).join('');
  const weeks=[];for(let i=7;i>=0;i--){const st=s.wk-i*7*DAY;weeks.push(recs().filter(r=>r.learntAt&&doneAt(r)>=st&&doneAt(r)<st+7*DAY).length)}const wm=Math.max(1,...weeks);
  const ph=peak<5?'after midnight':peak<12?'in the morning':peak<17?'in the afternoon':peak<21?'in the evening':'late at night';
  pane=`<div class="ins-grid rhythm"><div class="card heat"><h3>Last 18 weeks</h3><div class="hmap">${cells.join('')}</div><p class="mute small">Darker days had more research time. ${streak>1?`Current run: ${streak} days. Nice, but nothing breaks if it stops.`:'No streak counter to protect. Come back whenever.'}</p></div>
   <div class="card clockc"><h3>When you start</h3><svg viewBox="0 0 220 220" role="img" aria-label="Topics started by hour of day">${ring}<circle cx="${C}" cy="${C}" r="34" class="wh-core"/><text x="${C}" y="${C+6}" text-anchor="middle" class="wh-mid">${tk.length?String(peak).padStart(2,'0')+':00':'–'}</text></svg><p class="mute small">${tk.length?`Most topics start ${ph}.`:'Your rhythm appears after a few topics.'}</p></div>
   <div class="card weeksc"><h3>Learnt per week</h3><div class="wbars">${weeks.map((n,i)=>`<span class="${i===7?'cur':''}"><i style="height:${Math.round(100*n/wm)}%"></i><b>${n||''}</b></span>`).join('')}</div><p class="mute small">${s.week} this week, ${s.month} this month.</p></div></div>`}
 else if(tab==='map'){const mx=Math.max(1,...Object.values(s.ex)),un={};for(const t of unseen())un[t.cat]=(un[t.cat]||0)+1;const lt={};for(const r of recs())if(r.learntAt)lt[r.topic.cat]=(lt[r.topic.cat]||0)+1;
  pane=`<div class="ins-map">${['L','B','R'].map(z=>`<div class="zcol"><h3 class="zh"><i class="zd zd-${z}"></i>${ZNAME[z]}</h3><div class="mtiles">${CATS.filter(([k])=>(ZONE[k]||'B')===z).map(([k,n])=>{const p=s.ex[k]?Math.round(18+82*s.ex[k]/mx):0;return `<button class="mt ${p>52?'d':''}" style="--p:${p}%;--zc:var(--z${z.toLowerCase()})" data-act="drawcat" data-cat="${k}" title="Draw a topic from ${esc(n)}"><b>${esc(SHORT[k]||n)}</b><span>${lt[k]||0} learnt, ${un[k]||0} waiting</span></button>`}).join('')}</div></div>`).join('')}</div><p class="mute small ins-foot">Deeper colour means more explored. Tap any subject to draw a topic from it.</p>`}
 else if(tab==='queue'){const dl=allDiary().slice(0,5);
  pane=`<div class="ins-grid queue"><div class="card"><h3>Ready to reflect</h3>${aw.length?`<ul class="list">${aw.slice(0,5).map(rowHTML).join('')}</ul>`:'<p class="empty">Nothing waiting.</p>'}</div>
  <div class="card"><h3>Due for a revisit</h3>${!S.settings.revisions?'<p class="empty">Revisit prompts are off in Settings.</p>':due.length?`<ul class="qlist">${due.slice(0,5).map(d=>`<li><button class="lnkbtn" data-act="entry" data-id="${esc(d.r.id)}">${esc(d.r.topic.title)}</button><span class="mute small">${REV[d.k]}-day revisit</span><span class="acts"><button class="btn sm" data-act="revised" data-id="${esc(d.r.id)}">Revised it</button><button class="btn sm ghost" data-act="revskip" data-id="${esc(d.r.id)}">Skip</button></span></li>`).join('')}</ul>`:'<p class="empty">Nothing due. Revisits come 2, 7 and 30 days after you learn something.</p>'}</div>
  <div class="card"><h3>Recently logged</h3>${dl.length?`<ul class="qlist">${dl.map(e=>`<li><span class="dkind">${kic(e.kind)}</span><a href="${esc(e.url||'#diary')}" ${e.url?'target="_blank" rel="noopener noreferrer"':''}>${esc(e.title)}</a><span class="mute small">${esc(fdate(new Date(e.date+'T12:00').getTime()))}</span></li>`).join('')}</ul><p><a class="btn sm" href="#diary">Open the diary</a></p>`:'<p class="empty">Press Done on a source in any session and it appears here.</p>'}</div></div>`}
 else{const got=S.meta.traits||{};pane=`<div class="traits">${TRAITS.map(([id,name,how,line])=>`<div class="tcard ${got[id]?'got':''}"><span class="trait-ic" aria-hidden="true"><i></i></span><b>${esc(got[id]?name:'Not yet')}</b><p>${esc(got[id]?line.replace('{cat}','one subject'):how)}</p>${got[id]?`<small>${esc(fdate(got[id]))}</small>`:''}</div>`).join('')}</div><p class="mute small ins-foot">${Object.keys(got).length} of ${TRAITS.length}. Traits notice how you learn. None of them are goals.</p>`}
 return `<div class="ins wrap"><header class="ins-h"><h1>${s.learnt?`${s.learnt} learnt across ${s.cats} subject${s.cats===1?'':'s'}`:'Your learning, at a glance'}</h1><nav class="ins-tabs" role="tablist">${T.map(([k,l])=>`<a role="tab" href="#insights/${k}" aria-selected="${tab===k}">${l}${badge[k]?`<em>${badge[k]}</em>`:''}</a>`).join('')}</nav></header><div class="ins-pane">${pane}</div></div>`}
function vReflect(){const r=S.records[S.activeId];if(!r||!taken(r))return vSession();const t=r.topic,p=r.pack||{},qz=r.quiz,qb=aiBusy.has('quiz:'+r.id),cb=aiBusy.has('chal:'+r.id),fb=aiBusy.has('fb:'+r.id);
 const ans=qz?qz.qs.filter(q=>q.pick!=null).length:0;
 const quiz=qz?`<div class="quiz">${qz.qs.map((q,i)=>`<div class="qq"><p class="qt">${esc(q.q)}</p><div class="opts">${q.options.map((o,j)=>{const c=q.pick==null?'':j===q.answer?'right':j===q.pick?'wrong':'';return `<button class="opt ${c}" data-act="qpick" data-q="${i}" data-o="${j}" ${q.pick!=null?'disabled':''}>${esc(o)}</button>`}).join('')}</div>${q.pick!=null?`<p class="why"><strong>${q.pick===q.answer?'Right.':'Not quite.'}</strong> ${esc(q.why)}</p>`:''}</div>`).join('')}</div>
  <div class="acts" style="align-items:center;margin-top:18px"><p class="score">${ans===qz.qs.length?`You got ${qz.score} of ${qz.qs.length}.${qz.score<qz.qs.length?' Go back to the brief for the ones you missed.':''}`:`${ans} of ${qz.qs.length} answered.`}</p>${ST.ai?`<button class="btn sm ghost" data-act="mkquiz" data-confirm="Replace with a new quiz?" ${qb?'disabled':''}>${qb?'Writing…':'New quiz'}</button>`:''}</div>`
  :ST.ai?`<p class="mute">Five questions built from this topic and your notes, with an explanation after each answer.</p><button class="btn pri" data-act="mkquiz" ${qb?'disabled':''}>${qb?'Writing your quiz…':'Make my quiz'}</button>`
  :`${aiNudge('quiz')}<p class="mute">Meanwhile, check yourself: answer each research question aloud in about 30 seconds, then tick it.</p>${(p.questions||[]).map((q,i)=>`<label class="ck"><input type="checkbox" data-f="selfck" data-i="${i}" ${(r.selfcheck||[])[i]?'checked':''}><span>${esc(q)}</span></label>`).join('')}`;
 
 return `<div class="wrap pad"><a class="back" href="#session">← Back to the session</a><h1 style="font-size:clamp(30px,4vw,48px);max-width:26ch;margin-bottom:12px">${esc(t.title)}</h1><div class="tags">${catTag(t.cat)}${stTag(status(r))}</div>
 <p class="lede">Test it, say it, defend it, link it. About ten minutes, and only you see the results.</p>
 <div class="rf"><section class="panel rq"><h2>Quick check</h2>${quiz}</section>
 <section class="panel"><h2>Say it simply</h2><p class="mute">Explain it to a friend in four or five sentences.</p><textarea id="rf-explain" data-f="refl.explain" rows="6">${esc(r.refl.explain)}</textarea>${ST.ai?`<p><button class="btn sm" data-act="feedback" ${fb?'disabled':''}>${fb?'Reading…':'Check my explanation'}</button></p>`:aiNudge('feedback')}${fbHTML(r.feedback)}</section>
 <section class="panel"><h2>Hold your ground</h2><p class="chal">${esc(challengeFor(r))}</p><textarea id="rf-chal" data-f="challenge" rows="5" placeholder="Your reply">${esc(r.challengeReply||'')}</textarea>${ST.ai?`<p><button class="btn sm" data-act="chal" ${cb?'disabled':''}>${cb?'Reading…':'How did I do?'}</button></p>`:aiNudge('chal')}${r.challengeVerdict?`<div class="fb"><p>${esc(r.challengeVerdict.verdict)}</p>${r.challengeVerdict.add?`<h4>Add this</h4><p>${esc(r.challengeVerdict.add)}</p>`:''}</div>`:''}</section>
 ${patternReflectHTML(r)}</div>
 <div class="acts" style="margin-top:26px"><button class="btn hot" data-act="reflect" data-id="${esc(r.id)}">Record what I learnt</button></div></div>`}
/* ---------- Synapses: the learning graph ---------- */
const SYN_T=['yours','pattern','claude','thread','shared'];
const SYN_L={yours:'Your connections',pattern:'Same pattern',claude:'Found by AI',thread:'Brief threads',shared:'Shared ideas'};
const ZHEX={L:'#8cc8ff',R:'#ff7d9e',B:'#ffd98f'};
UI.syn={sel:null,types:new Set(SYN_T),view:'map',path:null,q:'',cache:null,pat:null};
const GENERIC=new Set('people world history today time times also into across between such other first many much make made makes making well even often still work works used using uses like based part ways become became because while where there these those which whose within without among against during under over since until about would could should might really very just than then they them their this that with from have been being were when your what some more most into only also each every both either three years year being does doing done things thing called kind kinds lot lots good great best better large small long high low make example examples research question questions topic topics idea ideas look find show shows explain understand learn learned learning'.split(' '));
const kw=s=>new Set(norm(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.has(w)&&!GENERIC.has(w)).map(w=>/(ss|is|us)$/.test(w)?w:w.replace(/s$/,'')));
const summ=r=>str((r.card&&r.card.idea)||r.refl.learned||(r.pack&&r.pack.why)||r.topic.hook,240);
function sharedEdges(nodes){const docs=nodes.map(n=>{const r=n.r,p=r.pack||{};return kw([r.topic.title,r.topic.hook,(p.terms||[]).map(t=>t.term).join(' '),r.notes,...Object.values(r.refl),r.card?[r.card.idea,...(r.card.takeaways||[])].join(' '):''].join(' '))});
 const df={};docs.forEach(d=>d.forEach(w=>df[w]=(df[w]||0)+1));const n=nodes.length,maxdf=Math.max(2,Math.floor(n*.35)),idf=w=>Math.log(1+n/df[w]);
 const cand=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let sc=0;const sh=[];for(const w of docs[i])if(df[w]<=maxdf&&docs[j].has(w)){sc+=idf(w);sh.push(w)}if(sh.length>=2&&sc>=2.2)cand.push({a:nodes[i].id,b:nodes[j].id,sc,words:sh.sort((x,y)=>idf(y)-idf(x)).slice(0,3)})}
 cand.sort((x,y)=>y.sc-x.sc);const deg={},out=[];for(const c of cand){if((deg[c.a]||0)>=3||(deg[c.b]||0)>=3)continue;deg[c.a]=(deg[c.a]||0)+1;deg[c.b]=(deg[c.b]||0)+1;out.push(c)}return out}
function graphData(){const nodes=recs().filter(taken).map(r=>({id:r.id,r,cat:r.topic.cat,zone:ZONE[r.topic.cat]||'B',learnt:!!r.learntAt,conf:r.confidence||0}));const ids=new Set(nodes.map(x=>x.id)),E=new Map();
 const add=(a,b,type,why)=>{if(a===b||!ids.has(a)||!ids.has(b))return;const k=a<b?a+'|'+b:b+'|'+a;let e=E.get(k);if(!e){e={k,source:a<b?a:b,target:a<b?b:a,types:[],whys:[]};E.set(k,e)}if(!e.types.includes(type))e.types.push(type);if(why&&!e.whys.some(w=>w.why===why))e.whys.push({type,why})};
 for(const r of recs()){if(!taken(r))continue;for(const l of r.links||[])add(r.id,l.to,'yours',l.note);for(const x of r.synapses||[])add(r.id,x.to,'claude',x.why);for(const id of r.topic.related||[])add(r.id,id,'thread','Suggested as a related thread in the research brief.')}
 for(const x of patternEdges().edges)add(x.a,x.b,'pattern','You saw the same pattern in both: '+PAT[x.p][1].toLowerCase()+'.');
 for(const x of sharedEdges(nodes))add(x.a,x.b,'shared','Shared ideas in your notes and briefs: '+x.words.join(', ')+'.');
 const zo={};nodes.forEach(x=>zo[x.id]=x.zone);
 const edges=[...E.values()].map(e=>Object.assign(e,{cross:(zo[e.source]==='L'&&zo[e.target]==='R')||(zo[e.source]==='R'&&zo[e.target]==='L')}));
 const order={yours:0,pattern:1,claude:2,thread:3,shared:4};edges.forEach(e=>e.whys.sort((a,b)=>order[a.type]-order[b.type]));return {nodes,edges}}
const eid=x=>typeof x==='object'?x.id:x;
const visEdges=d=>d.edges.filter(e=>e.types.some(t=>UI.syn.types.has(t))).map(e=>Object.assign(e,{type:SYN_T.find(t=>e.types.includes(t)&&UI.syn.types.has(t))}));
function trace(a,b){const vis=visEdges(UI.syn.cache),adj={};vis.forEach(e=>{const s=eid(e.source),t=eid(e.target);(adj[s]=adj[s]||[]).push([t,e]);(adj[t]=adj[t]||[]).push([s,e])});
 const prev={[a]:null},q=[a];while(q.length){const x=q.shift();if(x===b)break;for(const [y,e] of adj[x]||[])if(!(y in prev)){prev[y]=[x,e];q.push(y)}}
 if(!(b in prev))return [];const hops=[];let c=b;while(prev[c]){hops.unshift({from:prev[c][0],to:c,e:prev[c][1]});c=prev[c][0]}return hops}
const G={pos:{},zt:null,sim:null,nodeSel:null,linkSel:null,lblSel:null,hover:null,deg:{}};
const nrad=d=>5+(d.learnt?3:0)+d.conf*.7;
function mountGraph(){const box=$('#gbox');if(!box)return;const d3=window.d3;
 if(!d3){box.innerHTML='<p class="gnote">Loading the graph…</p>';d3Ready.then(()=>{if(route()==='synapses'&&window.d3)render()});return}
 if(G.sim)G.sim.stop();const data=UI.syn.cache,W=box.clientWidth,H=box.clientHeight,vis=visEdges(data);G.vis=vis;
 G.deg={};vis.forEach(e=>{G.deg[eid(e.source)]=(G.deg[eid(e.source)]||0)+1;G.deg[eid(e.target)]=(G.deg[eid(e.target)]||0)+1});
 const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','Map of your topics and the connections between them');
 const defs=svg.append('defs');
 const lg=(id,stops,r)=>{const g=defs.append('radialGradient').attr('id',id).attr('r',r||'60%');stops.forEach(([o,c,a])=>g.append('stop').attr('offset',o).attr('stop-color',c).attr('stop-opacity',a))};
 lg('gl-L',[[0,'#7fd4ff',.16],[.7,'#3b4bd6',.06],[1,'#100c2b',0]]);lg('gl-R',[[0,'#f26db8',.15],[.7,'#7a3bd6',.05],[1,'#100c2b',0]]);lg('gl-B',[[0,'#ffd36e',.14],[1,'#100c2b',0]]);
 ['L','R','B'].forEach(zn=>lg('ng-'+zn,[[0,'#ffffff',1],[.35,ZHEX[zn],1],[1,ZHEX[zn],.55]],'65%'));
 const gf=defs.append('filter').attr('id','gglow').attr('x','-80%').attr('y','-80%').attr('width','260%').attr('height','260%');gf.append('feGaussianBlur').attr('stdDeviation',4).attr('result','b');const fm=gf.append('feMerge');fm.append('feMergeNode').attr('in','b');fm.append('feMergeNode').attr('in','SourceGraphic');
 const stars=svg.insert('g',':first-child').attr('class','gstars');for(let i=0;i<70;i++){const a=hashf('s'+i),b=hashf('t'+i);stars.append('circle').attr('cx',(a*W).toFixed(1)).attr('cy',(b*H).toFixed(1)).attr('r',(.4+hashf('r'+i)*1.1).toFixed(2)).style('animation-delay',(-hashf('d'+i)*6).toFixed(2)+'s')}
 const z=svg.append('g'),sil=z.append('g').attr('class','sil');
 const lobe=(cx,side)=>{const x=W*cx,y=H*.47,rx=W*.215,ry=H*.43,k=side;return `M${x+k*rx*.92},${y-ry*.25} C${x+k*rx*1.05},${y-ry*.9} ${x-k*rx*.2},${y-ry*1.08} ${x-k*rx*.86},${y-ry*.66} C${x-k*rx*1.06},${y-ry*.3} ${x-k*rx*1.02},${y+ry*.5} ${x-k*rx*.7},${y+ry*.86} C${x-k*rx*.2},${y+ry*1.1} ${x+k*rx*.6},${y+ry*.92} ${x+k*rx*.96},${y+ry*.42} C${x+k*rx*1.06},${y+ry*.15} ${x+k*rx*1.02},${y-ry*.05} ${x+k*rx*.92},${y-ry*.25}Z`};
 sil.append('path').attr('class','lobe').attr('d',lobe(.285,-1)).attr('fill','url(#gl-L)');sil.append('path').attr('class','lobe').attr('d',lobe(.715,1)).attr('fill','url(#gl-R)');
 sil.append('ellipse').attr('class','lobe').attr('cx',W*.5).attr('cy',H*.47).attr('rx',W*.09).attr('ry',H*.3).attr('fill','url(#gl-B)').attr('stroke','none');
 for(let i=0;i<9;i++){const sd=i%2?1:-1,cx=W*(sd<0?.285:.715),y=H*(.16+i*.075),w=W*(.08+hashf('g'+i)*.08),off=(hashf('o'+i)-.5)*W*.08;sil.append('path').attr('class','gyrus').attr('d',`M${cx+off-w},${y} q${w*.5},${-H*.035} ${w},0 t${w},0`)}
 sil.append('line').attr('x1',W*.5).attr('x2',W*.5).attr('y1',H*.08).attr('y2',H*.86).attr('stroke-dasharray','2 7');
 [['Analytic',.07,'start','L'],['Bridge',.5,'middle','B'],['Expressive',.93,'end','R']].forEach(([t,x,a,zn])=>sil.append('text').attr('x',W*x).attr('y',H*.04+10).attr('text-anchor',a).attr('class','zl z-'+zn).text(t));
 sil.append('text').attr('x',W*.5).attr('y',H*.995-4).attr('text-anchor','middle').attr('class','sm').text('front of the brain at the top');
 const lk=z.append('g'),nd=z.append('g'),lb=z.append('g');
 const nodes=data.nodes;nodes.forEach(n=>{const p=G.pos[n.id];if(p){n.x=p[0]*W;n.y=p[1]*H}else if(n.x==null){const t=TOP[n.cat]||[.5,.5],h=hashf(n.id);n.x=(t[0]+(h-.5)*.06)*W;n.y=(t[1]+(hashf(n.id+'y')-.5)*.06)*H}});
 G.linkSel=lk.selectAll('path.e').data(vis).join('path').attr('class',e=>'e e-'+e.type+(e.cross?' cross':''));
 G.sigSel=lk.selectAll('path.sig').data(vis.filter(e=>e.type!=='shared')).join('path').attr('class',e=>'sig s-'+e.type).style('animation-delay',e=>(-hashf(e.k||'x')*3).toFixed(2)+'s');
 G.nodeSel=nd.selectAll('g').data(nodes,d=>d.id).join('g').attr('class','n').attr('tabindex',0).attr('role','button').attr('aria-label',d=>d.r.topic.title);
 G.nodeSel.append('circle').attr('class','halo').attr('r',d=>nrad(d)+5).attr('stroke',d=>ZHEX[d.zone]).style('display',d=>d.learnt?null:'none');
 G.nodeSel.append('circle').attr('class','core').attr('r',nrad).attr('fill',d=>`url(#ng-${d.zone})`).attr('filter',d=>d.learnt?'url(#gglow)':null);
 G.lblSel=lb.selectAll('text').data(nodes,d=>d.id).join('text').attr('class','lbl').attr('dy',d=>-nrad(d)-7).attr('text-anchor','middle').text(d=>{const t=d.r.topic.title;return t.length>34?t.slice(0,32)+'…':t});
 const fx=d=>(TOP[d.cat]||[.5,.5])[0]*W,fy=d=>(TOP[d.cat]||[.5,.5])[1]*H;
 const sim=G.sim=d3.forceSimulation(nodes).force('link',d3.forceLink(vis).id(d=>d.id).distance(e=>e.type==='yours'?60:80).strength(e=>e.type==='shared'?.08:.22))
  .force('charge',d3.forceManyBody().strength(-130)).force('x',d3.forceX(fx).strength(.17)).force('y',d3.forceY(fy).strength(.17)).force('col',d3.forceCollide(d=>nrad(d)+7))
  .alpha(Object.keys(G.pos).length?.35:1).on('tick',()=>{nodes.forEach(n=>{n.x=Math.max(14,Math.min(W-14,n.x));n.y=Math.max(22,Math.min(H-14,n.y));G.pos[n.id]=[n.x/W,n.y/H]});
   const curve=e=>{const a=e.source,b=e.target,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,k=.18*(hashf(e.k||'c')>.5?1:-1);return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${(mx-dy*k).toFixed(1)},${(my+dx*k).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`};
   G.linkSel.attr('d',curve);G.sigSel.attr('d',curve);G.nodeSel.attr('transform',d=>`translate(${d.x},${d.y})`);G.lblSel.attr('x',d=>{const hw=Math.min(d.r.topic.title.length,34)*3.4;return Math.max(hw+6,Math.min(W-hw-6,d.x))}).attr('y',d=>d.y)});
 if(RMQ.matches){sim.stop();for(let i=0;i<160;i++)sim.tick();sim.on('tick')()}
 G.nodeSel.call(d3.drag().on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.25).restart();d.fx=d.x;d.fy=d.y}).on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y}).on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=null;d.fy=null}))
  .on('click',(e,d)=>{e.stopPropagation();selectNode(d.id)}).on('dblclick',(e,d)=>{e.stopPropagation();UI.viewId=d.id;location.hash='entry'})
  .on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(d.id)}})
  .on('mouseenter',(e,d)=>{G.hover=d.id;applyHL()}).on('mouseleave',()=>{G.hover=null;applyHL()});
 const zoom=d3.zoom().scaleExtent([.6,3]).on('zoom',e=>{z.attr('transform',e.transform);G.zt=e.transform});svg.call(zoom).on('dblclick.zoom',null);if(G.zt)svg.call(zoom.transform,G.zt);
 svg.on('click',()=>{if(UI.syn.sel)selectNode(null)});applyHL()}
const hashf=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967295};
function applyHL(){if(!G.nodeSel)return;const s=UI.syn.sel||G.hover,nb=new Set();if(s){nb.add(s);G.vis.forEach(e=>{if(e.source.id===s)nb.add(e.target.id);if(e.target.id===s)nb.add(e.source.id)})}
 const pk=new Set(),pn=new Set();if(UI.syn.path&&UI.syn.path.hops)UI.syn.path.hops.forEach(h=>{pk.add(h.e.k);pn.add(h.from);pn.add(h.to)});
 const q=UI.syn.q.trim().toLowerCase(),few=UI.syn.cache.nodes.length<=16,m=d=>q&&d.r.topic.title.toLowerCase().includes(q);
 const pset=UI.syn.pat?new Set((patternEdges().by[UI.syn.pat])||[]):null;
 const dimN=d=>(s&&!nb.has(d.id))||(pn.size&&!pn.has(d.id))||(pset&&!pset.has(d.id));
 G.nodeSel.classed('dim',dimN).classed('sel',d=>d.id===UI.syn.sel).classed('match',m);
 const dimE=e=>(s&&e.source.id!==s&&e.target.id!==s)||(pk.size&&!pk.has(e.k));G.linkSel.classed('dim',dimE).classed('onpath',e=>pk.has(e.k));if(G.sigSel)G.sigSel.classed('dim',dimE).classed('hot',e=>!!s&&!dimE(e));
 G.lblSel.style('display',d=>(few||nb.has(d.id)||pn.has(d.id)||m(d)||(d.learnt&&(G.deg[d.id]||0)>=2))?null:'none').classed('dim',dimN)}
function selectNode(id){UI.syn.sel=id||null;const p=$('#gpanel');if(p){p.innerHTML=panelHTML();rise(p.children)}applyHL()}
function panelHTML(){const d=UI.syn.cache;if(!d)return '';const T=id=>S.records[id]?S.records[id].topic.title:id,vis=visEdges(d),sel=UI.syn.sel&&S.records[UI.syn.sel];
 if(sel){const mine=vis.filter(e=>eid(e.source)===sel.id||eid(e.target)===sel.id),busy=aiBusy.has('syn:'+sel.id),others=d.nodes.filter(n=>n.id!==sel.id);
  return `<div class="tags">${catTag(sel.topic.cat)}${stTag(status(sel))}</div><h2 style="margin-top:12px">${esc(sel.topic.title)}</h2><p class="mute">${esc(summ(sel))}</p>
  <div class="acts"><button class="btn sm" data-act="entry" data-id="${esc(sel.id)}">Open topic</button>${ST.ai?`<button class="btn sm dk" data-act="gfind" data-id="${esc(sel.id)}" ${busy?'disabled':''}>${busy?'Looking…':'Find connections'}</button>`:''}<button class="btn sm dk" data-act="gsel" data-id="">Overview</button></div>
  ${(sel.diary||[]).length?`<h3>Logged from this topic (${sel.diary.length})</h3><ul class="glist">${sel.diary.slice(-6).reverse().map(e=>`<li><a href="${esc(e.url||'#')}" target="_blank" rel="noopener noreferrer"><b>${esc(e.title)}</b><span>${esc(KIND[e.kind]?KIND[e.kind][0]:'Read')} on ${esc(fdate(new Date(e.date+'T12:00').getTime()))}${e.rating?', '+'\u2605'.repeat(e.rating):''}</span></a></li>`).join('')}</ul>`:''}
  <h3>Connections (${mine.length})</h3>${mine.length?`<ul class="glist">${mine.map(e=>{const o=eid(e.source)===sel.id?eid(e.target):eid(e.source);return `<li><button data-act="gsel" data-id="${esc(o)}"><b>${esc(T(o))}</b>${e.whys.filter(w=>UI.syn.types.has(w.type)).slice(0,2).map(w=>`<span><i class="sw sw-${w.type}"></i>${esc(w.why)}</span>`).join('')}</button></li>`}).join('')}</ul>`:`<p class="mute">No connections yet. ${ST.ai?'Ask your AI to look, or link one yourself below.':'Link one yourself below.'}</p>`}
  ${others.length?`<h3>Connect it yourself</h3><label class="lab" for="g-lk-to">Connects to</label><select id="g-lk-to">${others.map(n=>`<option value="${esc(n.id)}">${esc(n.r.topic.title)}</option>`).join('')}</select><label class="lab" for="g-lk-note" style="margin-top:10px">How they connect</label><textarea id="g-lk-note" rows="2"></textarea><p style="margin-top:10px"><button class="btn sm hot" data-act="glink" data-id="${esc(sel.id)}">Save connection</button></p>`:''}`}
 const deg={};vis.forEach(e=>{deg[eid(e.source)]=(deg[eid(e.source)]||0)+1;deg[eid(e.target)]=(deg[eid(e.target)]||0)+1});
 const hubs=d.nodes.filter(n=>deg[n.id]).sort((a,b)=>deg[b.id]-deg[a.id]).slice(0,4),lone=d.nodes.filter(n=>!deg[n.id]).slice(0,6),br=vis.filter(e=>e.cross).slice(0,5);
 const opts=sel2=>d.nodes.map(n=>`<option value="${esc(n.id)}" ${UI.syn.path&&UI.syn.path[sel2]===n.id?'selected':''}>${esc(n.r.topic.title)}</option>`).join('');
 const P=UI.syn.path;
 const PS=patternStats().slice(0,6);
 return `<h2>Overview</h2><p class="mute">Tap a topic to see why it connects. Drag to rearrange; scroll or pinch to zoom.</p>
 ${PS.length?`<h3>Patterns you keep seeing</h3><ul class="glist">${PS.map(x=>`<li><button data-act="gpat" data-v="${x.p}" aria-pressed="${UI.syn.pat===x.p}"><b>${esc(PAT[x.p][1])}</b><span>${x.ids.length} topic${x.ids.length>1?'s':''} across ${x.cats} subject${x.cats>1?'s':''}${x.cats>=3?'. A pattern you can now spot anywhere.':''}</span></button></li>`).join('')}</ul>`:`<h3>Patterns</h3><p class="mute small">Tag a pattern while you research or reflect, and topics that share it light up together here.</p>`}
 ${br.length?`<h3>Across the hemispheres</h3><ul class="glist">${br.map(e=>`<li><button data-act="gsel" data-id="${esc(eid(e.source))}"><b>${esc(T(eid(e.source)))} and ${esc(T(eid(e.target)))}</b><span>${esc((e.whys[0]||{}).why||SYN_L[e.type])}</span></button></li>`).join('')}</ul>`:''}
 ${hubs.length?`<h3>Most connected</h3><ul class="glist">${hubs.map(n=>`<li><button data-act="gsel" data-id="${esc(n.id)}"><b>${esc(n.r.topic.title)}</b><span>${deg[n.id]} connection${deg[n.id]>1?'s':''}</span></button></li>`).join('')}</ul>`:''}
 ${lone.length&&d.nodes.length>1?`<h3>Loose ends</h3><ul class="glist">${lone.map(n=>`<li><button data-act="gsel" data-id="${esc(n.id)}"><b>${esc(n.r.topic.title)}</b><span>No connections yet</span></button></li>`).join('')}</ul>`:''}
 ${d.nodes.length>2?`<h3>Trace a path between two topics</h3><select id="gp-a" aria-label="From">${opts('a')}</select><select id="gp-b" aria-label="To" style="margin-top:8px">${opts('b')}</select><p style="margin-top:10px"><button class="btn sm dk" data-act="gtrace">Show the path</button></p>
 ${P?(P.hops.length?`<ol class="hops">${P.hops.map(h=>`<li><b>${esc(T(h.from))} to ${esc(T(h.to))}</b><span>${esc((h.e.whys[0]||{}).why||SYN_L[h.e.type])}</span></li>`).join('')}</ol>`:`<p class="mute">No path between these yet. Connect a topic in between.</p>`):''}`:''}`}
function listHTML(d){const vis=visEdges(d),T=id=>S.records[id]?S.records[id].topic.title:id;if(!vis.length)return `<div class="gbox"><p class="gnote">No connections to list yet.</p></div>`;
 return `<div class="gtable-wrap"><table class="gtable stack"><thead><tr><th>Topic</th><th>Connects to</th><th>Why</th><th>Kind</th></tr></thead><tbody>${vis.map(e=>`<tr><td><button class="lnk" data-act="gsel" data-id="${esc(eid(e.source))}">${esc(T(eid(e.source)))}</button></td><td><button class="lnk" data-act="gsel" data-id="${esc(eid(e.target))}">${esc(T(eid(e.target)))}</button></td><td>${esc((e.whys[0]||{}).why||'')}</td><td><i class="sw sw-${e.type}"></i>${esc(SYN_L[e.type])}</td></tr>`).join('')}</tbody></table></div>`}
function vSynapses(){const d=UI.syn.cache=graphData();if(UI.syn.sel&&!S.records[UI.syn.sel])UI.syn.sel=null;const n=d.nodes.length,vis=visEdges(d),m=vis.length,br=vis.filter(e=>e.cross).length,busy=aiBusy.has('syn:all');
 return `<section class="syn"><div class="wrap synin"><div class="synhead"><h1>${n<2?'Your map draws itself as you learn':`${n} topics, ${m} connection${m===1?'':'s'}`}</h1>
 <p class="synsub">${n<2?'Take two topics and they appear here, wired together: links you make, links your AI finds, and ideas they share.':`${br?`${br} cross from analytic to expressive. `:''}Each line carries a reason you can read and say aloud.`}</p></div>
 <div class="synbar"><input id="g-q" data-f="g-q" type="search" placeholder="Find a topic" value="${esc(UI.syn.q)}" aria-label="Find a topic"><div class="chips">${SYN_T.map(t=>`<button class="chip dk" data-act="gtype" data-v="${t}" aria-pressed="${UI.syn.types.has(t)}"><i class="sw sw-${t}"></i>${SYN_L[t]}</button>`).join('')}</div>
 <div class="acts"><button class="btn sm dk" data-act="gview" data-v="${UI.syn.view==='map'?'list':'map'}">${UI.syn.view==='map'?'List view':'Map view'}</button>${ST.ai?`<button class="btn sm hot" data-act="gall" ${busy||n<2?'disabled':''}>${busy?'Looking for connections…':'Find new connections'}</button>`:`<button class="btn sm dk" data-act="aiopen" data-ctx="syn">${icon('spark')}Let AI find connections</button>`}</div></div>
 <div class="syngrid">${UI.syn.view==='map'?`<div class="gbox" id="gbox"></div>`:listHTML(d)}<aside class="gpanel" id="gpanel">${panelHTML()}</aside></div></div></section>`}
async function discoverFor(r,silent){const others=recs().filter(x=>taken(x)&&x.id!==r.id).sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,70);if(!others.length){if(!silent)toast('Connections need at least two topics.');return}
 const k='syn:'+r.id;if(aiBusy.has(k))return;await aiWait();if(!ST.ai){if(!silent)toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);if(route()==='synapses')selectNode(UI.syn.sel);
 try{const v=await ask(`You are mapping connections in a learner's personal knowledge base.

NEW TOPIC: [${r.id}] ${r.topic.title} (${CAT[r.topic.cat]}). ${summ(r)}

EARLIER TOPICS:
${others.map(o=>`- [${o.id}] ${o.topic.title} (${CAT[o.topic.cat]}): ${summ(o)}`).join('\n')}

Find up to 5 genuine, non-obvious intellectual connections between the NEW TOPIC and the earlier topics: a shared mechanism, a causal or historical link, the same underlying idea in another field, or an illuminating contrast. Skip weak links such as merely sharing a category. Each "why" is one specific sentence a curious person could say aloud in conversation. Use well-established knowledge and do not invent facts.
Reply with only JSON: [{"to":"<an id from the list>","kind":"mechanism|cause|history|analogy|contrast","strength":2,"why":"..."}] with strength from 1 to 3. Reply [] if there are none.`,'main');
  const ids=new Set(others.map(o=>o.id));r.synapses=(Array.isArray(v)?v:[]).filter(x=>x&&ids.has(x.to)&&str(x.why)).slice(0,5).map(x=>({to:x.to,why:str(x.why,400),kind:str(x.kind,20),strength:[1,2,3].includes(+x.strength)?+x.strength:2,at:now()}));r.synAt=now();persistRec(r);
  if(r.synapses.length)toast(`${r.synapses.length} new connection${r.synapses.length>1?'s':''} for "${r.topic.title.slice(0,48)}". See Synapses.`);else if(!silent)toast('No strong connections yet. They will appear as you learn more.')}
 catch(e){if(!silent)toast(aiMsg(e))}finally{aiBusy.delete(k);if(route()==='synapses')render()}}
async function discoverAll(){const list=recs().filter(taken).sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,90);if(list.length<2)return;const k='syn:all';if(aiBusy.has(k))return;await aiWait();if(!ST.ai){toast(aiMsg({code:'unavailable'}));return}aiBusy.add(k);render();
 const have=new Set();for(const r of list){for(const l of r.links||[])have.add([r.id,l.to].sort().join('|'));for(const x of r.synapses||[])have.add([r.id,x.to].sort().join('|'))}
 try{const v=await ask(`You are mapping connections in a learner's personal knowledge base. These are the topics they have studied:
${list.map(o=>`- [${o.id}] ${o.topic.title} (${CAT[o.topic.cat]}): ${summ(o)}`).join('\n')}

Pairs already connected (skip them): ${[...have].join(', ')||'none'}

Find up to 12 of the strongest, non-obvious intellectual connections between pairs of these topics: a shared mechanism, a causal or historical link, the same underlying idea in another field, or an illuminating contrast. Prefer pairs from different subjects. Each "why" is one specific sentence a curious person could say aloud. Use well-established knowledge and do not invent facts.
Reply with only JSON: [{"a":"<id>","b":"<id>","kind":"mechanism|cause|history|analogy|contrast","strength":2,"why":"..."}]`,'main');
  const ids=new Set(list.map(o=>o.id));let n=0;for(const x of Array.isArray(v)?v:[]){if(!x||!ids.has(x.a)||!ids.has(x.b)||x.a===x.b||!str(x.why))continue;const key=[x.a,x.b].sort().join('|');if(have.has(key))continue;have.add(key);const r=S.records[x.a];r.synapses=(r.synapses||[]).concat({to:x.b,why:str(x.why,400),kind:str(x.kind,20),strength:[1,2,3].includes(+x.strength)?+x.strength:2,at:now()}).slice(-12);persistRec(r);n++}
  toast(n?`Found ${n} new connection${n>1?'s':''}.`:'No new strong connections this time.')}
 catch(e){toast(aiMsg(e))}finally{aiBusy.delete(k);render()}}
const autoSyn=r=>{if(ST.ai&&recs().filter(taken).length>1&&(!r.synAt||now()-r.synAt>6e5))setTimeout(()=>discoverFor(r,true),600)};
async function copyText(text,el){try{await navigator.clipboard.writeText(text);toast('Copied.');return true}catch(e){if(el){el.focus();el.select();try{if(document.execCommand('copy')){toast('Copied.');return true}}catch(x){}}toast('Copy was blocked. The text is selected; copy it manually.');return false}}

/* ---------- Backup ---------- */
const exportObj=()=>({app:'omnivore',v:2,exportedAt:new Date().toISOString(),profile:{name:S.profile.name},settings:Object.assign({},S.settings,{ai:{provider:S.settings.ai.provider,model:S.settings.ai.model}}),pool:S.pool,meta:S.meta,activeId:S.activeId,records:recs()});
async function doImport(text){let o;try{o=JSON.parse(text)}catch(e){toast('That is not valid JSON.');return}
 if(!o||o.app!=='omnivore'||!Array.isArray(o.records)){toast('This does not look like an OMNIVORE backup.');return}
 if(ST.loadFailed){toast('Storage is unreachable, so import is paused.');return}
 const n=fresh();n.settings=Object.assign(n.settings,o.settings||{});n.pool=Array.isArray(o.pool)?o.pool.filter(validTopic):[];n.meta=Object.assign(n.meta,o.meta||{});n.activeId=o.activeId||null;
 let bad=0;for(const r of o.records){if(r&&validTopic(r.topic)&&r.id===r.topic.id)n.records[r.id]=normRec(r);else bad++}
 n.settings.ai=S.settings.ai;n.secrets=S.secrets;n.profile=S.profile;n.meta.erasedAt=now();const tt=now()+1;for(const r of Object.values(n.records))r.touchedAt=tt;n.savedAt=tt;S=n;UI.shownId=null;syncAI();toast('Importing…');
  persist();await flush();toast(`Imported ${Object.keys(S.records).length} topics${bad?`, skipped ${bad} unreadable`:''}.`);render()}
async function eraseAll(){if(ST.loadFailed){toast('Storage is unreachable, so erasing is paused.');return}const keep={settings:S.settings,secrets:S.secrets,profile:S.profile};S=fresh();Object.assign(S,keep);S.meta.erasedAt=now();persist();UI.shownId=null;
 await flush();toast('Your topics and notes were erased.');render()}

/* ---------- Research: session length, Wikipedia, quick outline, deep research, checked links ---------- */
const PLAN_OPTS=[30,60,90,120];
const planMin=r=>(r&&r.plan&&PLAN_OPTS.includes(+r.plan.minutes))?+r.plan.minutes:({1:30,2:60,3:90}[r&&r.topic&&r.topic.diff]||30);
const PH_FR=[[0,1/6,'Context','Get the background and the standard account'],[1/6,2/3,'Investigate','The central ideas, evidence and developments'],[2/3,5/6,'Push back','The strongest criticism or alternative'],[5/6,1,'Consolidate','Pull it together and form your own view']];
const PHKEY=['context','investigate','pushback','consolidate'];
const phasesFor=r=>{const M=planMin(r);return PH_FR.map(([a,b,n,d])=>[Math.round(a*M),Math.round(b*M),n,d])};
const RS={};const rs=id=>RS[id]||(RS[id]={});

/* Wikipedia: accurate tags and a real reading list, with or without AI */
const WIKI=new Map();
const wurl=t=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'));
function wikiFor(t){if(WIKI.has(t.id))return WIKI.get(t.id);
const q=t.wiki||t.title.replace(/[“”"‘’?!:]/g,' ').replace(/'s\b/g,'').replace(/\b(the idea of|why|how|what|when|who|does|do|did|is|are|was|were|should|could|can|really|actually|a bit of both|or)\b/gi,' ').replace(/\s+/g,' ').trim();
 const p=(async()=>{const j=await (await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=8&srprop=wordcount&srsearch='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer'})).json();
  const hits=((j.query&&j.query.search)||[]).filter(h=>!/^(List of|Index of|Outline of|Timeline of|Glossary of)|\(disambiguation\)|^\d{4} in /i.test(h.title)&&h.wordcount>300);
  if(!hits.length)return null;let sum=null;
  try{sum=await (await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(hits[0].title.replace(/ /g,'_')),{credentials:'omit',referrerPolicy:'no-referrer'})).json()}catch(e){}
  return {title:hits[0].title,extract:sum&&sum.type!=='disambiguation'&&sum.extract?str(sum.extract,1100):'',url:wurl(hits[0].title),
   pages:hits.slice(0,5).map(h=>({title:h.title,url:wurl(h.title),minutes:Math.max(3,Math.round((h.wordcount||1500)/230))}))}})().catch(()=>null);
 WIKI.set(t.id,p);return p}
function wikiTags(w){const out=[];for(const p of (w&&w.pages)||[]){const t=p.title.replace(/\s*\(.*\)$/,'');if(t.length>40)continue;const lo=t.toLowerCase();
 if(out.some(o=>o.toLowerCase().includes(lo)||lo.includes(o.toLowerCase())))continue;out.push(t);if(out.length>=3)break}return out}
const ytSearch=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
function baseMaterials(r){const w=r.wiki,q=r.topic.title.replace(/\?$/,''),M=planMin(r),out=[];
 (w&&w.pages||[]).slice(0,3).forEach((p,i)=>out.push({id:'w'+i,kind:'read',title:p.title,url:p.url,site:'Wikipedia',minutes:Math.min(p.minutes,i?15:20),phase:i?'investigate':'context',why:i?'Related article for wider context.':'The overview: timeline, key names and the standard account.',ok:true,src:'wiki'}));
 out.push({id:'ys',kind:'watch',title:'Explainers and lectures on YouTube',url:ytSearch(q+' explained'),site:'YouTube search',minutes:Math.round(M/4),phase:'investigate',why:'Pick one talk from a channel you trust.',ok:true,search:true,src:'search'});
 out.push({id:'cs',kind:'read',title:'The case against',url:'https://www.google.com/search?q='+encodeURIComponent(q+' criticism'),site:'Google search',minutes:Math.round(M/6),phase:'pushback',why:'Find the strongest opposing argument.',ok:true,search:true,src:'search'});
 return out}

/* Prompts: a fast outline, then a researched plan */
function deepPrompt(r,live){const t=r.topic,M=planMin(r),q=x=>Math.round(M*x);return `${live?'Use web search.':'Work from what you know; do not invent anything. Only include a link if you are confident that exact page exists (for example the Wikipedia article, an official site, a well-known publication, or a YouTube video you know well); every link will be checked and dead ones dropped.'} Build a ${M}-minute self-study plan and overview on this topic for a curious adult who wants to understand it well enough to discuss it with a well-read friend.
Topic: "${t.title}"
Category: ${CAT[t.cat]}. Difficulty: ${DIFF[t.diff]}. Context: ${t.hook}

Materials:
- Find real, currently available, free-to-access materials: at least 2 videos (lectures, explainers, documentaries or talks from reputable channels, ideally on YouTube) and at least 3 readings (long-form explainers, quality journalism, reports, academic summaries, encyclopedia entries). A podcast episode is welcome.
- Prefer reputable publishers and real experts. Avoid paywalls, listicles, content farms and AI-generated pages.
- Only include URLs that appeared in your search results in this session, copied exactly. Never build or guess a URL. For videos give the direct watch URL.
- Fit them into ${M} minutes across four phases: context (about ${q(1/6)} min), investigate (about ${q(1/2)} min), pushback (about ${q(1/6)} min, the strongest opposing case) and consolidate (about ${q(1/6)} min, mostly the reader's own notes, so at most one short item). Total material time about ${q(.8)} minutes. Give each item realistic minutes (video length, or reading time at 230 words per minute).
Overview: what someone needs to know, grounded in what you found. Use Indian and international examples where relevant. Where values are contested, represent workers, consumers and affected communities, and give the strongest opposing arguments fairly. British English. No em dashes.
${lensLine()}

Reply with only JSON, no text before or after:
{"tags":["3 to 5 precise concepts, as encyclopedia article titles"],
"overview":{"summary":"5 to 7 sentences","know":["6 to 8 essential points, one sentence each"],"timeline":[{"when":"year or date","what":"one line"}],"debates":[{"view":"a position","case":"its best argument in one sentence"}],"terms":[{"term":"...","meaning":"plain one-sentence definition"}]},
"materials":[{"kind":"watch|read|listen","title":"exact published title","url":"https://...","site":"publisher or channel","minutes":12,"phase":"context|investigate|pushback|consolidate","why":"what it gives you, one line","covers":"one sentence on what the source itself says"}],
"questions":["4 research questions; one asks for the strongest counter-argument; one asks for a concrete case"],
"objectives":["3, each starting with a verb"],
"contemporary":false,"dateNote":""}
Also include "patterns": 1 to 3 ids from this list that best describe the topic's underlying structure: ${PATTERNS.map(p=>p[0]+' ('+p[1]+')').join(', ')}.`}

/* Running the two passes */
/* Model fallback: if one model's quota is used up, use the other one (they have separate limits). */
const AIBLOCK=(()=>{try{const o=JSON.parse(localStorage.getItem('omni-aiblock')||'{}');for(const k in o)if(!(o[k]>Date.now()))delete o[k];return o}catch(e){return {}}})();
const blocked=m=>AIBLOCK[m]&&AIBLOCK[m]>now();
const block=(m,until)=>{AIBLOCK[m]=until;try{localStorage.setItem('omni-aiblock',JSON.stringify(AIBLOCK))}catch(e){}};
const nextReset=()=>{const d=new Date(),la=new Date(d.toLocaleString('en-US',{timeZone:'America/Los_Angeles'})),off=d-la,m=new Date(la);m.setHours(24,0,0,0);return m.getTime()+off};
/* Web search goes only to models allowed to search. On Gemini's free tier, Gemini 3 and newer have no search allowance, while Gemini 2.x does. */
function searchModels(c){const all=c.models||[],main=c.model,fast=c.fast||c.model;let list=[main,fast];
 if(c.provider==='gemini'){const g2=all.filter(m=>/^gemini-2(\.\d)?-/.test(m)&&!/tts|image|audio|live|embed/.test(m)).sort((a,b)=>(/lite/.test(b)-/lite/.test(a))||b.localeCompare(a));list=[...list,...g2]}
 return list.filter((m,i,a)=>m&&a.indexOf(m)===i&&!blocked('search:'+m)&&!blocked(m))}
async function askSearch(prompt,signal){const c=aiCfg(),key=S.secrets[c.provider];let last;
 for(const model of searchModels(c)){try{const out=await complete(c.provider,key,model,prompt,{mode:'search',signal});ST.aiState='ready';return Object.assign(typeof out==='string'?{text:out}:out,{model,searched:true})}
  catch(e){last=e;if(e.code==='cancelled'||e.code==='bad_key')throw e;
   if(['no_free_quota','search_quota','quota_day'].includes(e.code)){block('search:'+model,nextReset());continue}
   if(e.code==='rate_minute'){block('search:'+model,now()+90e3);continue}
   if(e.code==='bad_request'||e.code==='model'){block('search:'+model,nextReset());continue}
   throw e}}
 // No model can search right now: write the plan from the model's own knowledge. Every link is still checked.
 const out=await askTier(prompt,'main','normal',signal);return {text:typeof out==='string'?out:out.text,sources:[],searched:false,why:last&&last.message}}
async function askTier(prompt,tier,mode,signal){if(!ST.ai)throw new AIError('unavailable','Connect an AI in Settings to use this.');if(mode==='search')return askSearch(prompt,signal);const c=aiCfg(),key=S.secrets[c.provider];
 const first=tier==='fast'?(c.fast||c.model):c.model,second=tier==='fast'?c.model:(c.fast||c.model);
 const order=[first,second].filter((m,i,a)=>m&&a.indexOf(m)===i).sort((a,b)=>blocked(a)-blocked(b));
 let last;for(const model of order){for(const md of mode==='search'&&blocked('search:'+model)?['normal']:[mode]){
  try{const out=await complete(c.provider,key,model,prompt,{mode:md,signal});ST.aiState='ready';return out}
  catch(e){last=e;if(e.code==='quota_day'||e.code==='no_free_quota'){block(model,e.code==='quota_day'?nextReset():now()+864e5);break}
   if(e.code==='search_quota'){block('search:'+model,nextReset());try{const out=await complete(c.provider,key,model,prompt,{mode:'normal',signal});return out}catch(e2){last=e2}}
   if(e.code==='rate_minute'&&order.length>1)break;
   throw e}}}
 throw last}
function cleanTags(a){return strs(a,5,40).map(x=>x.replace(/^#/,'')).filter(x=>!/^(idea|state|power|history|society|people|world|theory|concept|topic)$/i.test(x)).slice(0,5)}
function cleanOverview(o){o=o&&typeof o==='object'?o:{};return {summary:str(o.summary,1600),know:strs(o.know,9,320),
 timeline:(Array.isArray(o.timeline)?o.timeline:[]).map(x=>({when:str(x&&x.when,40),what:str(x&&x.what,220)})).filter(x=>x.what).slice(0,10),
 debates:(Array.isArray(o.debates)?o.debates:[]).map(x=>({view:str(x&&x.view,120),case:str(x&&x.case,320)})).filter(x=>x.view).slice(0,5),
 terms:(Array.isArray(o.terms)?o.terms:[]).map(x=>({term:str(x&&x.term,60),meaning:str(x&&x.meaning,260)})).filter(x=>x.term).slice(0,8)}}
function cleanMaterials(a){return (Array.isArray(a)?a:[]).map((m,i)=>({id:'m'+i+'-'+hashf(String(m&&m.url)).toString(36).slice(2,6),kind:['watch','read','listen'].includes(m&&m.kind)?m.kind:'read',title:str(m&&m.title,200),url:typeof (m&&m.url)==='string'?m.url.trim().slice(0,1000):'',site:str(m&&m.site,80),minutes:Math.max(1,Math.min(120,Math.round(+(m&&m.minutes)||10))),phase:PHKEY.includes(m&&m.phase)?m.phase:'investigate',why:str(m&&m.why,220),covers:str(m&&m.covers,320)})).filter(m=>m.title&&/^https:\/\//.test(m.url)).slice(0,12)}
async function checkLinks(urls){if(!urls.length)return {};const res=await api('POST','/api/links',{urls});if(!res.ok)return null;const by={};for(const x of res.results||[])by[x.url]=x;return by}
function fitPlan(mats,M){const order=m=>PHKEY.indexOf(m.phase);mats.sort((a,b)=>order(a)-order(b));const cap=M*.95;let tot=0;const out=[];
 for(const m of mats){if(tot+m.minutes>cap&&out.filter(x=>x.phase===m.phase).length)continue;out.push(m);tot+=m.minutes}return out}
async function runDeep(r,force){const k=rs(r.id);if(!ST.ai||k.deep)return k.deep;if(r.research&&r.research.state==='done'&&!force)return;
 k.ctl=new AbortController();k.step='search';k.start=now();k.found=0;k.kept=0;k.wasLib=!!(r.research&&r.research.library);if(!k.wasLib)r.research={state:'running',at:now()};refreshTopic(r);
 k.deep=(async()=>{try{
  const live=!!aiCfg().search;k.live=live;
  const res=await Promise.race([askTier(deepPrompt(r,live),'main',live?'search':'quick',k.ctl.signal),wait(live?120000:45000).then(()=>{k.ctl.abort();throw new AIError('timeout','The AI took too long, so the library plan stays in place.')})]);const txt=typeof res==='string'?res:res.text;const v=parseJSON(txt);
  let mats=cleanMaterials(v.materials);const extra=((res&&res.sources)||[]).filter(s=>/^https:\/\//.test(s.url)).slice(0,6);
  k.step='check';k.found=mats.length;refreshTopic(r);
  const by=await checkLinks([...mats.map(m=>m.url),...(mats.length<4?extra.map(s=>s.url):[])].slice(0,16));
  if(by){mats=mats.map(m=>{const c=by[m.url];if(!c||c.ok===false)return null;const o=Object.assign({},m,{url:c.final||m.url,ok:c.ok===true?true:'maybe'});
    if(c.minutes&&(c.kind==='video'||(o.kind==='read'&&Math.abs(c.minutes-o.minutes)>o.minutes)))o.minutes=Math.min(120,c.minutes);if(c.kind==='video')o.kind='watch';if(c.site&&!o.site)o.site=c.site;if(c.title)o.pageTitle=c.title;if(c.paywall)o.paywall=true;return o}).filter(Boolean);
   if(mats.length<4)for(const s of extra){const c=by[s.url];if(!c||c.ok!==true||mats.some(m=>m.url===c.final))continue;mats.push({id:'g'+hashf(c.final).toString(36).slice(2,7),kind:c.kind==='video'?'watch':'read',title:c.title||s.title||c.site,url:c.final,site:c.site,minutes:c.minutes||10,phase:'investigate',why:'Found while researching this topic.',ok:true});if(mats.length>=6)break}}
  else mats=mats.map(m=>Object.assign(m,{ok:'unchecked'}));
  k.kept=mats.length;
  if(mats.length<3&&r.wiki)mats=mats.concat(baseMaterials(r).filter(b=>b.src==='wiki'&&!mats.some(m=>m.url===b.url)));
  const wasLib=k.wasLib;
  if(wasLib){const have=new Set(r.materials.map(m=>m.url));const add=mats.filter(m=>!have.has(m.url)).map(m=>Object.assign(m,{ai:true}));r.materials=r.materials.concat(add);r.aiExtra={overview:cleanOverview(v.overview),at:now(),by:aiName(),added:add.length}}
  else{r.materials=fitPlan(mats,planMin(r));r.overview=cleanOverview(v.overview);r.overview.at=now();r.overview.by=aiName()}
  const tg=cleanTags(v.tags);if(tg.length)r.tags=tg;if(Array.isArray(v.patterns)&&v.patterns.length)r.patAI=v.patterns.filter(p=>PAT[p]).slice(0,3);
  if(!r.pack||r.pack.offline||r.pack.quick||r.pack.by==='ai'||r.pack.by==='claude'){const p=cleanPack(Object.assign({why:(r.quick&&r.quick.gist)||(r.pack&&r.pack.why)},v,{searches:(r.pack&&r.pack.searches)||[],sources:[]}),r.topic,'ai');if(!p.offline)r.pack=p}
  if(wasLib){r.research=Object.assign({},r.research||{},{state:'done',aiAt:now()});persistRec(r);landed(r);return}
  k.tries=0;r.research={state:'done',at:now(),by:aiName(),found:k.found,kept:k.kept,checked:!!by,searched:!!res.searched,model:res.model||''};persistRec(r);sharePack(r);landed(r)}
 catch(e){k.err=e;if(e&&e.code==='cancelled'){}else if(k.wasLib)toast(aiMsg(e));else r.research={state:'error',at:now(),msg:aiMsg(e)};refreshTopic(r)}
 finally{k.deep=null;k.step=null;refreshTopic(r)}})();return k.deep}
/* Shared research: once anyone has researched a topic, everyone opens the checked plan instantly. */
const ago=t=>{const d=Math.round((now()-(t||now()))/DAY);return d<1?'today':d<2?'yesterday':d<30?d+' days ago':'a while ago'};
const packDone=r=>r.research&&r.research.state==='done';
async function loadShared(r){if(packDone(r))return true;let j;try{const x=await fetch('/api/packs?id='+encodeURIComponent(r.id),{credentials:'omit',headers:{'X-Omni':'1'}});if(!x.ok)return false;j=await x.json()}catch(e){return false}
 const p=j&&j.pack;if(!p||!Array.isArray(p.materials)||!S.records[r.id]||packDone(r))return !!packDone(r);
 applyPack(r,p,{by:p.by||'AI',shared:true,at:p.at});return true}
function applyPack(r,p,meta){const mats=cleanMaterials(p.materials).map((m,i)=>Object.assign(m,{ok:p.materials[i]&&p.materials[i].ok===true?true:'maybe'}));if(mats.length<2)return;
 r.materials=fitPlan(mats,planMin(r));r.overview=cleanOverview(p.overview||{});r.overview.at=meta.at||now();r.overview.by=meta.by;const tg=cleanTags(p.tags);if(tg.length)r.tags=tg;
 r.research={state:'done',at:meta.at||now(),by:meta.by,found:mats.length,kept:mats.length,checked:true,searched:!!p.searched,shared:!!meta.shared,library:!!meta.library};persistRec(r);verifyPack(r);if(!meta.library&&S.activeId===r.id&&taken(r))setTimeout(()=>landed(r),0);else refreshTopic(r)}
async function verifyPack(r){const todo=(r.materials||[]).filter(m=>!m.search&&m.ok!==true);if(!todo.length)return;const by=await checkLinks(todo.map(m=>m.url));if(!by||!S.records[r.id])return;
 r.materials=r.materials.filter(m=>{const c=by[m.url];if(!c||m.search)return true;if(c.ok===false)return false;m.ok=c.ok===true?true:'maybe';if(c.kind==='video'&&c.minutes)m.minutes=Math.min(120,c.minutes);return true});persistRec(r);refreshTopic(r)}
function sharePack(r){if(!ACC.on||!r.materials||r.materials.length<2)return;const pack={materials:r.materials.filter(m=>!m.search).map(m=>({kind:m.kind,title:m.title,url:m.url,site:m.site,minutes:m.minutes,phase:m.phase,why:m.why,covers:m.covers,ok:m.ok===true,paywall:!!m.paywall})),overview:r.overview,tags:r.tags,by:aiName(),searched:!!(r.research&&r.research.searched)};
 fetch('/api/packs',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Omni':'1'},body:JSON.stringify({id:r.id,pack})}).catch(()=>{})}
/** Everything a topic needs, started as early as possible: on reveal (prefetch) and on take. */
function prepTopic(r,full){
 if(!full){libPack(r.id).then(p=>{if(!S.records[r.id]||(r.tags||[]).length)return;const tg=p?cleanTags(p.tags):[];if(tg.length){r.tags=tg;refreshTopic(r)}else wikiFor(r.topic).then(w=>{if(w&&S.records[r.id]&&!(r.tags||[]).length){r.wiki=w;r.tags=wikiTags(w);refreshTopic(r)}})});return}
 libPack(r.id).then(p=>{
  if(p){applyLibrary(r,p);return}
  wikiFor(r.topic).then(w=>{if(!w||!S.records[r.id])return;r.wiki=w;if(!(r.tags||[]).length)r.tags=wikiTags(w);if(!(r.materials||[]).length)r.materials=baseMaterials(r);persistRec(r);refreshTopic(r)});
  if(!packDone(r)){const k=rs(r.id);if(k.prep)return;k.prep=loadShared(r).then(ok=>{k.prep=null;if(!ok&&ST.ai&&!packDone(r))runDeep(r)})}})}
function landed(r){UI.landed=r.id;UI.fresh=new Set(['sources','overview']);clearTimeout(UI.landT);UI.landT=setTimeout(()=>{if(UI.landed===r.id){UI.landed=null;UI.fresh=null;const el=$('#rail');if(el){el.classList.add('out');setTimeout(()=>updateRail(r),400)}}},14000);
 if(route()==='session'&&S.activeId===r.id)render();
 else toast(`${aiName()} finished researching “${r.topic.title.slice(0,50)}”. ${r.research.kept} sources checked and ready.`)}
/** Re-render only what shows a topic, without disturbing typing. */
function refreshTopic(r){const rt=route();if(rt==='session'&&S.activeId===r.id){const a=document.activeElement;if(a&&a.id==='notes'){updateRail(r);return}render()}
 else if(rt==='home'&&UI.shownId===r.id){const el=$('#hero .kw');if(el)el.outerHTML=tagChips(r)}}
const tagList=r=>(r&&r.tags&&r.tags.length)?r.tags:keywords(r.topic||r,3);
const tagChips=r=>{const k=tagList(r);return k.length?`<ul class="kw" aria-label="Key concepts">${k.slice(0,4).map((w,i)=>`<li style="--i:${i}">${esc(w)}</li>`).join('')}</ul>`:'<ul class="kw"></ul>'};

/* ---------- Voice: one consistent character, drawn from how curious, scattered, deep-diving minds work ---------- */
const VOICE={
 quick:['Outline first. Rabbit holes after.','Finding the edges of the topic before the details pile up.','Sketching the shape of it, so the deep read has somewhere to land.','Five seconds of structure saves thirty minutes of wandering.'],
 deep:['Opening the tabs so you don’t have to.','Following one link. Then the link inside that link.','Checking which videos are actually about this, not just titled like it.','Throwing out the ones behind a paywall.','Looking for the strongest argument against the obvious answer.','Separating what happened from what people say happened.','Fitting it into your plan. Roughly. Time is soft.','Reading past the first paragraph, which is where most sources stop.'],
 check:['Clicking every link so you don’t hit a dead one.','Timing the videos. Exactly, not “about ten minutes”.'],
 quiz:['Writing questions you can’t answer by vibes alone.','Making five questions. One of them is sneaky.'],
 topics:['Hunting for twenty things you didn’t know you’d care about.'],
 pick:n=>VOICE[n][Math.floor(Math.random()*VOICE[n].length)],
};
function overLine(m,M){if(m<M)return '';const x=m/M;
 if(x>=2)return `Double your plan. When it clicks, it clicks. Write the one-line version now, while it’s vivid.`;
 if(x>=1.5)return `${Math.round(m)} minutes in. Time blindness or genuine interest? Either way, note the best bit before it slips.`;
 return `That’s your ${M} minutes. Wrap up, or ride it a little longer. Both are allowed.`}
function heroLine(){const dm=dayMoment();if(dm&&Math.random()<.5)return dm;const h=new Date().getHours(),gap=UI.gapDays||0;
 if(gap>=7&&recs().length)return 'Welcome back. No streak to mourn, no backlog to clear. Pick up anything.';
 if(h<5)return `It’s ${h===0?'midnight':h+'am'}. Prime rabbit-hole hours. The brief will still be here at breakfast.`;
 if(h<10)return 'Morning brain is a different animal. A good time for the demanding ones.';
 return 'One topic, a planned block of your own research, then ten minutes to make it stick.'}

/* Traits: small recognitions unlocked by behaviour, never by streak pressure */
const TRAITS=[
 ['ignition','Ignition','Took your first topic.','The first one is the hardest to start. Done.'],
 ['rabbit','Rabbit hole','Three topics in a row from one subject.','Three in a row from {cat}. Not lost, thorough.'],
 ['special','Special interest','Eight topics in one subject.','{cat} has become your thing. Every circle needs the person who knows a lot about one thing.'],
 ['wide','Wide angle','Ten subjects inside two weeks.','Ten subjects in two weeks. Generalists connect what specialists can’t.'],
 ['hyper','Hyperfocus','A session that ran past twice its plan.','Twice your planned time. When it clicks, it clicks.'],
 ['konami','Old school','Entered a cheat code from 1986.','Up, up, down, down. Some knowledge never leaves.'],
 ['bookmarker','Saved for later','Put a topic on your read-later list.','Not now is not never. It will find its way back to you.'],
 ['night','Night shift','Started a topic between midnight and 5am.','Some ideas only turn up after midnight. This was one.'],
 ['tabs','Tab collector','Opened six sources on one topic.','Six sources on one topic. That’s not a mess, that’s a reading list.'],
 ['picky','Picky, in a good way','Passed five topics, then took one.','Five passes, then a yes. Interest can’t be forced, only found.'],
 ['infodump','Ready to infodump','Explained a topic in 120 words or more.','That explanation could carry a dinner party.'],
 ['comeback','Comeback','Took a topic after a week or more away.','Back after a break. No backlog, no guilt, just the next thing.'],
 ['deepend','Deep end','Learnt a demanding topic.','A demanding one, finished. Future you just got more interesting.'],
 ['connector','Connector','Drew five connections by hand.','Five links drawn by hand. This is how ideas start talking to each other.'],
 ['spotter','Pattern spotter','Saw the same pattern in three different subjects.','Same pattern, three subjects. That\u2019s not a coincidence, that\u2019s a lens.'],
 ['bridge','Bridge builder','Connected analytic and expressive topics three times.','Three bridges between the analytic and the expressive. The interesting ideas live in between.'],
 ['diarist','Diarist','Logged ten sources in your diary.','Ten things logged. Your diary is turning into a reading list people would borrow.'],
];
const TRAIT=Object.fromEntries(TRAITS.map(t=>[t[0],t]));
function unlock(id,ctx){S.meta.traits=S.meta.traits||{};if(S.meta.traits[id]||!TRAIT[id])return;S.meta.traits[id]=now();persist();
 const [,name,,line]=TRAIT[id];showTrait(name,line.replace('{cat}',ctx&&ctx.cat?CAT[ctx.cat]:'one subject'))}
function showTrait(name,line){let el=$('#trait');if(el)el.remove();el=document.createElement('div');el.id='trait';el.className='trait';el.setAttribute('role','status');document.body.appendChild(el);
 el.innerHTML=`<span class="trait-ic" aria-hidden="true"><i></i></span><span><small>Trait unlocked</small><b>${esc(name)}</b><em>${esc(line)}</em></span><a href="#insights/traits" class="trait-go">See all</a><button type="button" class="trait-x" aria-label="Dismiss">\u00d7</button>`;
 const bye=()=>{clearTimeout(el._t);el.classList.remove('on');setTimeout(()=>el.remove(),RMQ.matches?0:600)};el.querySelector('.trait-x').onclick=bye;el.querySelector('.trait-go').addEventListener('click',bye);
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));el._t=setTimeout(bye,6500);el.onmouseenter=()=>clearTimeout(el._t);el.onmouseleave=()=>{el._t=setTimeout(bye,2500)}}
function traitsOnTake(r){const tk=recs().filter(taken).sort((a,b)=>(a.acceptedAt||0)-(b.acceptedAt||0));
 if(tk.length>=1)unlock('ignition');
 const last3=tk.slice(-3);if(last3.length===3&&last3.every(x=>x.topic.cat===r.topic.cat))unlock('rabbit',{cat:r.topic.cat});
 if(tk.filter(x=>x.topic.cat===r.topic.cat).length>=8)unlock('special',{cat:r.topic.cat});
 if(new Set(tk.filter(x=>(x.acceptedAt||0)>now()-14*DAY).map(x=>x.topic.cat)).size>=10)unlock('wide');
 const h=new Date().getHours();if(h<5)unlock('night');
 if((S.meta.passStreak||0)>=5)unlock('picky');S.meta.passStreak=0;
 if((UI.gapDays||0)>=7)unlock('comeback')}

/* ---------- Session ---------- */
const KIND={watch:['Watch','video'],read:['Read','article'],listen:['Listen','podcast']};
const KICON={watch:'<path d="M5 6.5h14v11H5z"/><path d="M10.5 9.5v5l4-2.5z"/>',read:'<path d="M4.5 6c2.5-1 5-1 7.5.6V19c-2.5-1.6-5-1.6-7.5-.6zM19.5 6c-2.5-1-5-1-7.5.6V19c2.5-1.6 5-1.6 7.5-.6z"/>',listen:'<path d="M5 14v-2a7 7 0 0114 0v2"/><rect x="4" y="13.5" width="3.5" height="5.5" rx="1.2"/><rect x="16.5" y="13.5" width="3.5" height="5.5" rx="1.2"/>'};
const kic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${KICON[k]||KICON.read}</svg>`;
function updateRail(r){const el=$('#rail');if(!el)return;el.outerHTML=railHTML(r)}
function railHTML(r){const k=RS[r.id]||{};
 if(k.deep){const sec=Math.floor((now()-(k.start||now()))/1000);const step=k.step==='check'?`Checking ${k.found} links`:k.live?(sec<12?'Searching the web':sec<35?'Reading what it found':'Writing your overview'):(sec<5?'Thinking it through':'Writing your plan');
  return `<div class="rail" id="rail" aria-live="polite"><span class="rail-pulse" aria-hidden="true"></span><span class="rail-txt"><b>${esc(aiName())} is researching</b><span>${step}. ${esc(k.line||(k.line=VOICE.pick(k.step==='check'?'check':'deep')))}</span></span><span class="rail-t">${Math.floor(sec/60)}:${pad2(sec%60)}</span></div>`}
 if(UI.landed===r.id&&r.research&&r.research.state==='done')return `<div class="rail done" id="rail" role="status"><span class="rail-ok" aria-hidden="true">${icon('check')}</span><span class="rail-txt"><b>${r.research.shared||r.research.library?'Research ready':esc(r.research.by||aiName())+' finished the research'}</b><span>${r.research.library?`This topic came with its research done: ${r.research.kept} sources and an overview, ready the moment you opened it.`:r.research.shared?`Someone in your circle researched this topic ${esc(ago(r.research.at))}, so it opened instantly: ${r.research.kept} checked sources and an overview.`:`${r.research.kept} source${r.research.kept===1?'':'s'} ${r.research.checked?'checked and kept':'found'}, overview written. Nothing you wrote was touched.`}</span></span><button class="btn sm" data-act="landedok">Got it</button></div>`;
 if(r.research&&r.research.state==='error')return `<div class="rail err" id="rail"><span class="rail-txt"><b>The deep read didn’t finish</b><span>${esc(r.research.msg||'')}</span></span><button class="btn sm" data-act="deepgo">Try again</button></div>`;
 return '<div id="rail" hidden></div>'}
setInterval(()=>{if(route()!=='session')return;const r=S.records[S.activeId];if(!r)return;const k=RS[r.id];if(k&&k.deep){if(Math.random()<.12)k.line=null;updateRail(r)}},1000);
function matHTML(r,m){const lg=(r.diary||[]).some(d=>d.mid===m.id);const [verb]=KIND[m.kind]||KIND.read;
 return `<li class="mat k-${m.kind}${m.search?' srch-m':''}"><a class="mat-main" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" data-act="matopen" data-mid="${esc(m.id)}"><span class="mat-ic">${kic(m.kind)}</span><span class="mat-t"><b>${esc(m.title)}</b><span>${esc(m.site||'')}${m.site?', ':''}${m.search?'search':verb.toLowerCase()} ${m.minutes} min${m.ai?', added by your AI':''}${m.ok==='maybe'?', link not verified':''}${m.ok==='unchecked'?', unchecked':''}${m.paywall?', may be paywalled':''}</span></span></a>
 ${m.why?`<p class="mat-why">${esc(m.why)}</p>`:''}${m.search?'':`<div class="mat-acts"><button class="btn sm ${lg?'on':''}" data-act="matdone" data-mid="${esc(m.id)}" aria-pressed="${lg}">${icon('check')}${lg?'Logged':'Done'}</button><button class="btn sm ghost" data-act="matlog" data-mid="${esc(m.id)}">Log with notes</button></div>`}</li>`}
function sourcesHTML(r){const mats=r.materials||[],P=phasesFor(r),k=RS[r.id]||{},fresh=UI.fresh&&UI.fresh.has('sources')&&UI.landed===r.id;
 const blocks=PHKEY.map((key,i)=>{const list=mats.filter(m=>m.phase===key),mins=list.reduce((a,m)=>a+m.minutes,0);
  return `<li class="blk"><div class="blk-h"><span class="blk-n">${P[i][0]}–${P[i][1]} min</span><b>${P[i][2]}</b><span class="mute">${esc(P[i][3])}${mins?`, about ${mins} min of material`:''}</span></div>${list.length?`<ul class="mats">${list.map(m=>matHTML(r,m)).join('')}</ul>`:key==='consolidate'?`<p class="blk-own">Your own notes: the three things you’d tell a friend, and what would change your mind.</p>`:k.deep?'<p class="blk-own loading">Finding something good for this part…</p>':''}</li>`}).join('');
 return `<section class="${fresh?'fresh':''}"><h2>Your ${planMin(r)}-minute plan</h2>${!ST.ai?aiNudge('brief'):''}<ol class="blocks">${blocks}</ol>
 ${r.research&&r.research.library?`<p class="mute small libnote">Researched for OMNIVORE: each source chosen for this topic, every link and video checked. Check publication dates against the events they describe.</p>`:r.research&&r.research.state==='done'&&r.research.checked?`<p class="mute small">Links were opened and checked when this plan was made${mats.some(m=>m.kind==='watch'&&m.ok===true)?'; video lengths are exact':''}. Check publication dates against the events they describe.</p>`:''}
 ${ST.ai&&r.research&&r.research.library?`<div class="deeper"><div><b>Want more?</b><span>${r.aiExtra?`${esc(r.aiExtra.by)} added ${r.aiExtra.added} source${r.aiExtra.added===1?'':'s'}, marked below.`:`Ask ${esc(aiName())} for extra sources and a second opinion. One request, a few seconds; your plan stays as it is.`}</span></div><button class="btn sm" data-act="deepgo" ${RS[r.id]&&RS[r.id].deep?'disabled':''}>${RS[r.id]&&RS[r.id].deep?'Asking…':r.aiExtra?'Ask again':'Go deeper with AI'}</button></div>`:''}</section>
 <section><h2>Your research mission</h2><ol class="qs">${(r.pack&&r.pack.questions||[]).map(q=>`<li>${esc(q)}</li>`).join('')}</ol></section>
 ${(r.pack&&r.pack.terms||[]).length?`<section><h2>Terms to get clear on</h2><dl class="terms">${r.pack.terms.map(x=>`<dt>${esc(x.term)}</dt><dd>${esc(x.hint)}</dd>`).join('')}</dl></section>`:''}
 ${(r.pack&&r.pack.objectives||[]).length?`<section><h2>By the end you should be able to</h2><ul class="plain">${r.pack.objectives.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}
 ${(r.pack&&r.pack.searches||[]).length?`<section><h2>Searches to start from</h2><ul class="srch">${r.pack.searches.map(s=>`<li><a href="${esc(s.where==='youtube'?ytSearch(s.q):'https://www.google.com/search?q='+encodeURIComponent(s.q))}" target="_blank" rel="noopener noreferrer"><span>${s.where==='youtube'?'YouTube':'Google'}</span>${esc(s.q)}</a></li>`).join('')}</ul></section>`:''}
 ${threadsHTML(r)}${r.pack&&r.pack.dateNote?`<p class="note">${esc(r.pack.dateNote)}</p>`:''}
 <p class="acts"><button class="btn sm ghost" data-act="logother">Log something you found yourself</button>${ST.ai&&!k.deep&&r.research&&r.research.state==='done'?'<button class="btn sm ghost" data-act="deepgo" data-confirm="Research again and replace the plan?">Research again</button>':''}</p>`}
function overviewHTML(r){const o=r.overview,q=r.quick,w=r.wiki,k=RS[r.id]||{},fresh=UI.fresh&&UI.fresh.has('overview')&&UI.landed===r.id;
 if(o&&(o.summary||o.know.length))return `<section class="ov ${fresh?'fresh':''}"><h2>The short version</h2><p class="ov-sum">${esc(o.summary)}</p>
  ${o.know.length?`<h2>What you need to know</h2><ul class="know">${o.know.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  ${o.timeline.length?`<h2>Timeline</h2><ol class="tl">${o.timeline.map(x=>`<li><b>${esc(x.when)}</b><span>${esc(x.what)}</span></li>`).join('')}</ol>`:''}
  ${o.debates.length?`<h2>Where people disagree</h2><div class="deb">${o.debates.map(x=>`<div><b>${esc(x.view)}</b><p>${esc(x.case)}</p></div>`).join('')}</div>`:''}
  ${o.terms.length?`<h2>Key terms</h2><dl class="terms">${o.terms.map(x=>`<dt>${esc(x.term)}</dt><dd>${esc(x.meaning)}</dd>`).join('')}</dl>`:''}
  ${(r.materials||[]).some(m=>m.covers)?`<h2>What each source says</h2><ul class="covers">${r.materials.filter(m=>m.covers).map(m=>`<li><span class="mat-ic">${kic(m.kind)}</span><span><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.title)}</a><span>${esc(m.covers)}</span></span></li>`).join('')}</ul>`:''}
  ${r.aiExtra&&r.aiExtra.overview&&r.aiExtra.overview.summary?`<h2>${esc(r.aiExtra.by)} adds</h2><p>${esc(r.aiExtra.overview.summary)}</p>${r.aiExtra.overview.know.length?`<ul class="know">${r.aiExtra.overview.know.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`:''}
  <p class="mute small">${o.by==='OMNIVORE library'?`Researched and written for OMNIVORE from the sources in your plan, ${esc(fdate(o.at))}. If you spot an error, note it in your research notes.`:`Written by ${esc(o.by||aiName())} from the sources it found, ${esc(fdate(o.at))}. AI can be wrong: check anything you plan to repeat.`}</p></section>`;
 const wiki=w&&w.extract?`<section><h2>From Wikipedia: ${esc(w.title)}</h2><p class="ov-sum">${esc(w.extract)}</p><p><a class="btn sm" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${icon('external')}Read the full article</a></p><p class="mute small">Text from Wikipedia, CC BY-SA 4.0.</p></section>`:'';
 if(q&&q.outline.length)return `<section class="ov"><h2>The shape of it</h2><p class="ov-sum">${esc(q.gist)}</p><div class="outline">${q.outline.map(x=>`<div><b>${esc(x.h)}</b><ul>${x.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>
  ${k.deep?`<p class="mute small">This is the quick outline. The full overview, built from checked sources, lands here when the deep read finishes.</p>`:''}</section>${wiki}`;
 return `${ST.ai?(k.deep||k.quick?`<p class="loading">${esc(VOICE.pick('quick'))}</p>`:''):aiNudge('brief')}${wiki||(ST.ai?'':'<p class="mute">The AI overview summarises every source in your plan. Without AI, the Wikipedia summary appears here when it loads.</p>')}`}
function vSession(){const r=S.records[S.activeId];
 if(r&&taken(r)&&!packDone(r)&&!(r.research&&r.research.state==='error')){UI.kicked=UI.kicked||new Set();if(!UI.kicked.has(r.id)){UI.kicked.add(r.id);setTimeout(()=>prepTopic(r,true),0)}}
 if(!r||!taken(r))return `<div class="wrap pad blank"><h1>No topic in progress</h1><p class="mute">Fire one from the home screen, or reopen one from your library.</p><div class="acts"><button class="btn pri" data-act="draw">Fire a topic</button><a class="btn" href="#library">Open my library</a></div></div>`;
 const t=r.topic,running=!!r.timer.run,M=planMin(r),P=phasesFor(r),v=UI.sview||'sources';
 return `<div class="sess z${zoneOf(t.cat)}"><header class="sesshero"><div class="sh-art">${motif(t,{size:'hero'})}</div><div class="wrap sh-in">
  <p class="meta">${catTag(t.cat)}${tag(DIFF[t.diff])}${stTag(status(r))}${r.revisits.length?tag('Revisit'):''}</p>
  <h1>${esc(t.title)}</h1>${tagChips(r)}<p class="lede">${esc((r.pack&&!r.pack.offline&&r.pack.why)||t.hook)}</p>${(r.facts||[]).length?`<p class="dyk"><b>Did you know?</b> <span>${esc(r.facts[Math.floor(Date.now()/36e5)%r.facts.length])}</span></p>`:''}</div></header>
 <div class="wrap">
 <div class="planbar"><span class="lab">Plan</span><div class="seg3" role="radiogroup" aria-label="Session length">${PLAN_OPTS.map(n=>`<button type="button" role="radio" aria-checked="${n===M}" data-act="plan" data-v="${n}">${n} min</button>`).join('')}</div><span class="mute small">${r.plan&&r.plan.auto?'Suggested for this topic. ':''}${DIFF[t.diff]} topics usually need about ${({1:30,2:60,3:90})[t.diff]||30}.</span></div>
 <div class="clock" id="clock"><div><div class="dig"><span id="dig">${clockText(r)}</span><small> / ${M}:00</small></div><div class="digsub" id="digsub"></div></div>
  <div class="ctl">${running?`<button class="btn" data-act="pause">Pause</button>`:`<button class="btn go" data-act="start">${elapsed(r)?'Resume':`Start the ${M} minutes`}</button>`}<button class="btn" data-act="reset" data-confirm="Reset to 0:00?">Reset</button></div>
  <div class="track">${P.map(ph=>`<div class="seg" style="flex:${ph[1]-ph[0]}"><div class="bar"><i></i></div><b>${ph[0]}–${ph[1]} ${ph[2]}</b><span>${ph[3]}</span></div>`).join('')}</div></div>
 ${railHTML(r)}
 <div class="cols"><div class="brief"><div class="vtog" role="tablist" aria-label="View"><button role="tab" aria-selected="${v==='sources'}" data-act="sview" data-v="sources">${kic('read')}Sources and plan</button><button role="tab" aria-selected="${v==='overview'}" data-act="sview" data-v="overview">${icon('spark')}AI overview</button></div>
  <div class="vpane" role="tabpanel">${v==='overview'?overviewHTML(r):sourcesHTML(r)}</div></div>
 <aside class="side" id="notes-panel"><label class="lab" for="notes">Research notes</label><textarea id="notes" data-f="notes" rows="13" placeholder="Claims, names, dates and where you found them. Anything that rhymes with a topic you\u2019ve done before?">${esc(r.notes)}</textarea><p class="mute small" id="notesState">${r.notes?'Saved.':'Notes save as you type.'}</p>${patternSideHTML(r)}
 <button class="btn hot wide" data-act="reflectgo">Done researching: reflect</button><button class="btn wide" data-act="reflect" data-id="${esc(r.id)}">Record what I learnt</button><button class="btn ghost wide" data-act="later" data-id="${esc(r.id)}">Save for later</button><button class="btn ghost wide" data-act="skiptopic" data-confirm="Retire this topic for good?">Skip this topic</button></aside></div></div>
 <div class="sbar" role="region" aria-label="Session controls"><span class="sdig" id="sdig">${clockText(r)}</span>${running?`<button class="btn sm" data-act="pause">Pause</button>`:`<button class="btn sm go" data-act="start">${elapsed(r)?'Resume':'Start'}</button>`}<a class="btn sm" href="#notes-panel" data-act="jumpnotes">Notes</a><button class="btn sm hot" data-act="reflectgo">Reflect</button></div></div>`}

/* ---------- Ignition: the in-between screen while the outline is written ---------- */
async function ignite(r){if(RMQ.matches)return;const t=r.topic,el=document.createElement('div');el.className='ignite z'+zoneOf(t.cat);el.setAttribute('role','status');
 el.innerHTML=`<div class="ig-art">${motif(t,{size:'hero'})}</div><div class="ig-in"><p class="ig-sub"><i class="zd zd-${zoneOf(t.cat)}"></i>${esc(CAT[t.cat])}</p><h2>${esc(t.title)}</h2><p class="ig-line">${esc(Math.random()<.5?VOICE.pick('deep'):'While it opens: '+pickFact())}</p><span class="ig-bar"><i></i></span></div>`;
 document.body.appendChild(el);const t0=now();
 const ready=ST.ai?Promise.race([rs(r.id).quick||Promise.resolve(),wait(4500)]):Promise.race([wikiFor(t),wait(1400)]);
 await ready;await wait(Math.max(0,1100-(now()-t0)));el.classList.add('out');setTimeout(()=>el.remove(),420)}

/* ---------- Diary: log what you watched and read ---------- */
const domainOf=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
function autoTags(r,m){const out=[SHORT[r.topic.cat]||CAT[r.topic.cat],...tagList(r).slice(0,2),(KIND[m.kind]||KIND.read)[1],/youtube/.test(m.url)?'YouTube':/wikipedia/.test(m.url)?'Wikipedia':(m.site||domainOf(m.url)).replace(/^YouTube, /,'')];
 const ph=PHKEY.indexOf(m.phase);if(ph>=0)out.push(PH_FR[ph][2].toLowerCase());
 const seen=new Set();return out.filter(x=>x&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase())).slice(0,7)}
function logEntry(r,m,extra){r.diary=r.diary||[];const e=Object.assign({id:'d'+now().toString(36)+Math.floor(rnd()*1e4).toString(36),mid:m.id||'',title:m.title,url:m.url||'',kind:m.kind||'read',site:m.site||domainOf(m.url||''),minutes:m.minutes||0,date:ymd(now()),tags:autoTags(r,m),rating:0,note:'',at:now()},extra||{});
 r.diary.push(e);persistRec(r);const n=recs().reduce((a,x)=>a+(x.diary||[]).length,0);if(n>=10)unlock('diarist');return e}
const allDiary=()=>recs().flatMap(r=>(r.diary||[]).map(e=>Object.assign({r},e))).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.at-a.at);
function stars(n,act,id){return `<span class="stars" role="${act?'radiogroup':'img'}" aria-label="${n?n+' out of 5':'Not rated'}">${[1,2,3,4,5].map(i=>act?`<button type="button" class="st ${i<=n?'on':''}" data-act="${act}" data-v="${i}" ${id?`data-id="${esc(id)}"`:''} role="radio" aria-checked="${i===n}" aria-label="${i} star${i>1?'s':''}">★</button>`:`<i class="st ${i<=n?'on':''}">★</i>`).join('')}</span>`}
function vDiary(){const all=allDiary(),D=UI.diary||(UI.diary={q:'',tag:''});const q=D.q.trim().toLowerCase();
 const tc={};all.forEach(e=>(e.tags||[]).forEach(t=>tc[t]=(tc[t]||0)+1));const topTags=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,14);
 const list=all.filter(e=>(!D.tag||(e.tags||[]).includes(D.tag))&&(!q||[e.title,e.site,e.note,...(e.tags||[]),e.r.topic.title].join(' ').toLowerCase().includes(q)));
 const by={};list.forEach(e=>{const k=(e.date||'').slice(0,7);(by[k]=by[k]||[]).push(e)});
 const mins=all.reduce((a,e)=>a+(e.minutes||0),0),thisMo=all.filter(e=>(e.date||'').slice(0,7)===ymd(now()).slice(0,7)).length;
 return `<div class="wrap pad diary">${libTabs('diary')}<div class="dhead2"><h1>Diary</h1><p class="mute">${all.length?`${all.length} logged, ${thisMo} this month, about ${fmin(mins*MIN)} of watching and reading.`:'Everything you watch, read or listen to while researching, logged with the date and tags filled in for you.'}</p><button class="btn pri" data-act="logother">Log something</button></div>
 ${all.length?`<div class="ctrls"><input type="search" id="dq" data-f="diary-q" placeholder="Search titles, notes and tags" value="${esc(D.q)}" aria-label="Search the diary"></div><div class="chips">${D.tag?`<button class="chip" data-act="dtag" data-v="" aria-pressed="false">All</button>`:''}${topTags.map(([t,n])=>`<button class="chip" data-act="dtag" data-v="${esc(t)}" aria-pressed="${D.tag===t}">${esc(t)}<em>${n}</em></button>`).join('')}</div>
 ${Object.keys(by).sort().reverse().map(k=>`<h2 class="dmonth">${new Date(k+'-01T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><ul class="dlist">${by[k].map(e=>`<li class="dent"><span class="dday"><b>${+e.date.slice(8,10)}</b><small>${new Date(e.date+'T12:00').toLocaleDateString('en-GB',{weekday:'short'})}</small></span><span class="dkind">${kic(e.kind)}</span>
  <span class="dbody"><span class="dtitle">${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.title)}</a>`:esc(e.title)}</span><span class="dmeta">${esc(e.site||'')}${e.minutes?`, ${e.minutes} min`:''}. From <button class="lnkbtn" data-act="entry" data-id="${esc(e.r.id)}">${esc(e.r.topic.title.slice(0,70))}</button></span>${e.note?`<span class="dnote">${esc(e.note)}</span>`:''}<span class="dtags">${(e.tags||[]).map(t=>`<button class="dtg" data-act="dtag" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</span></span>
  <span class="dside2">${stars(e.rating||0)}<button class="btn sm ghost" data-act="logedit" data-id="${esc(e.r.id)}" data-e="${esc(e.id)}">Edit</button></span></li>`).join('')}</ul>`).join('')||'<p class="empty">Nothing matches.</p>'}`:`<div class="dempty"><p>Press <b>Done</b> on any video or reading in a session and it lands here, dated and tagged. Press <b>Log with notes</b> to rate it and say what stayed with you.</p></div>`}</div>`}
const libTabs=cur=>`<nav class="libtabs" aria-label="Library"><a href="#library" ${cur==='library'?'aria-current="page"':''}>My topics</a><a href="#browse" ${cur==='browse'?'aria-current="page"':''}>Browse</a><a href="#diary" ${cur==='diary'?'aria-current="page"':''}>Diary</a></nav>`;
function vBrowse(){const B=UI.browse||(UI.browse={q:'',cat:'',n:40,fresh:false}),fw=freshWeek(),q=B.q.trim().toLowerCase();
 let list=unseen().filter(t=>(!B.cat||t.cat===B.cat)&&(!B.fresh||(fw&&fw.isNew(t)))&&(!q||(t.title+' '+(t.hook||'')+' '+(t.tags||[]).join(' ')).toLowerCase().includes(q)));
 list.sort((a,b)=>((fw&&fw.isNew(b))-(fw&&fw.isNew(a)))||a.title.localeCompare(b.title));const total=list.length;list=list.slice(0,B.n);
 const counts={};unseen().forEach(t=>counts[t.cat]=(counts[t.cat]||0)+1);
 return `<div class="wrap pad browse">${libTabs('browse')}<h1 style="font-size:clamp(34px,4vw,50px)">Browse</h1><p class="mute">${unseen().length} topics you haven\u2019t drawn yet. Firing is still the fun way in; this is for when you already know what you\u2019re in the mood for.</p>
 <div class="ctrls"><input type="search" data-f="browse-q" id="bq" placeholder="Search titles, hooks and concepts" value="${esc(B.q)}" aria-label="Search topics"><select data-f="browse-cat" aria-label="Subject"><option value="">All subjects</option>${CATS.map(([k,n])=>`<option value="${k}" ${B.cat===k?'selected':''}>${esc(n)} (${counts[k]||0})</option>`).join('')}</select>${fw&&fw.left?`<button class="chip" data-act="bfresh" aria-pressed="${B.fresh}">New this week<em>${fw.left}</em></button>`:''}</div>
 ${total?`<ul class="blist">${list.map(t=>`<li class="z${zoneOf(t.cat)}"><div class="bl-art">${motif(t,{size:'thumb'})}</div><div class="bl-t"><p class="meta">${catTag(t.cat)}${tag(DIFF[t.diff])}${fw&&fw.isNew(t)?'<span class="tag newtag">New</span>':''}</p><b>${esc(t.title)}</b><span>${esc(t.hook||'')}</span></div><button class="btn sm" data-act="takeid" data-id="${esc(t.id)}">Take it</button></li>`).join('')}</ul>
 ${total>list.length?`<p class="acts"><button class="btn" data-act="bmore">Show more (${total-list.length} left)</button></p>`:''}`:'<p class="empty">Nothing matches. Try another word or subject.</p>'}</div>`}
function logSheetHTML(s){const d=s.data,e=d.e;return `<h2 id="sheet-t">${d.isNew?'Log something':'Log it'}</h2><p class="mute">${esc(d.topicTitle||'')}</p>
 <form data-form="log" novalidate>${d.free?`<label class="lab" for="lg-url">Link (optional)</label><input id="lg-url" name="url" type="url" inputmode="url" placeholder="https://" value="${esc(e.url||'')}">`:''}
 <label class="lab" for="lg-title">Title</label><input id="lg-title" name="title" required value="${esc(e.title||'')}" maxlength="200">
 ${d.free?`<label class="lab" for="lg-topic">Topic</label><select id="lg-topic" name="topic">${recs().filter(taken).sort((a,b)=>lastTouch(b)-lastTouch(a)).map(r=>`<option value="${esc(r.id)}" ${r.id===d.rid?'selected':''}>${esc(r.topic.title.slice(0,80))}</option>`).join('')}</select>`:''}
 <span class="lab">What was it?</span><div class="seg3" role="radiogroup">${Object.keys(KIND).map(k=>`<button type="button" role="radio" aria-checked="${e.kind===k}" data-act="lgkind" data-v="${k}">${KIND[k][0]}</button>`).join('')}</div>
 <div class="two"><div><label class="lab" for="lg-date">Date</label><input id="lg-date" name="date" type="date" value="${esc(e.date)}"></div><div><span class="lab">Rating</span>${stars(e.rating||0,'lgrate')}</div></div>
 <span class="lab">Tags</span><div class="tagedit">${(e.tags||[]).map((t,i)=>`<span class="tg">${esc(t)}<button type="button" data-act="lgtagx" data-i="${i}" aria-label="Remove ${esc(t)}">×</button></span>`).join('')}<input id="lg-tag" data-f="lg-tag" placeholder="Add a tag, press Enter" maxlength="40" autocomplete="off"></div>
 <label class="lab" for="lg-note">What stayed with you (optional)</label><textarea id="lg-note" name="note" rows="3">${esc(e.note||'')}</textarea>
 ${s.err?`<p class="err">${esc(s.err)}</p>`:''}<div class="acts">${d.editing?'<button type="button" class="btn ghost" data-act="lgdel">Remove from diary</button>':''}<button class="btn pri wide">${d.editing?'Save changes':'Save to diary'}</button></div></form>`}

/* ---------- After learning: a clear next step ---------- */
function nextHTML(r){const s=stats(),last=r.topic.cat,deg=(UI.syn.cache?visEdges(UI.syn.cache):[]).filter(e=>eid(e.source)===r.id||eid(e.target)===r.id).length;
 const rel=(r.topic.related||[]).map(id=>topicById(id)).find(t=>t&&!S.records[t.id]&&inDiscovery(t.id));
 const ex=explored(),wide=CATS.map(c=>c[0]).filter(k=>unseen().some(t=>t.cat===k)).sort((a,b)=>ex[a]-ex[b])[0];
 return `<section class="nextup" id="nextup"><div class="nx-h"><span class="nx-mark" aria-hidden="true">${icon('check')}</span><div><h2>Learnt. ${s.week>1?`That’s ${s.week} this week.`:'First of the week.'}</h2><p>${esc(r.topic.title)} joins your map. Where next?</p></div></div>
 <div class="nxgrid"><button class="nx pri" data-act="nextfire"><b>Fire the next topic</b><span>Anything, any subject</span></button>
 ${rel?`<button class="nx" data-act="takeid" data-id="${esc(rel.id)}"><b>Follow the thread</b><span>${esc(rel.title.slice(0,70))}</span></button>`:unseen().some(t=>t.cat===last)?`<button class="nx" data-act="deeper" data-cat="${last}"><b>Go deeper</b><span>Another from ${esc(SHORT[last]||CAT[last])}</span></button>`:''}
 ${wide&&wide!==last?`<button class="nx" data-act="drawcat" data-cat="${wide}"><b>Go wider</b><span>Your least explored: ${esc(SHORT[wide]||CAT[wide])}</span></button>`:''}
 ${(()=>{const tw=rhymeFor(r);return tw?`<button class="nx" data-act="cmpopen" data-a="${esc(r.id)}" data-b="${esc(tw.r.id)}"><b>Find its twin</b><span>Compare with ${esc(tw.r.topic.title.slice(0,60))}</span></button>`:''})()}
 <button class="nx" data-act="synsel" data-id="${esc(r.id)}"><b>See it in Synapses</b><span>${deg?deg+' connection'+(deg>1?'s':'')+' so far':'Find what it connects to'}</span></button></div></section>`}

/* ---------- Patterns: learning to see the same structure in different places ----------
   Research basis: comparing two cases side by side (analogical encoding) transfers far better
   than studying each alone; naming the shared principle makes it retrievable later; building
   your own links beats studying given ones; interleaving subjects sharpens what is similar
   and what is not. So: name a pattern, compare two topics, say where the comparison breaks. */
const PATTERNS=[
 ['feedback','Feedback loop','A change feeds back on itself, amplifying or damping it.','bank runs, thermostats, viral posts'],
 ['incentives','Incentives bend behaviour','People optimise for what is rewarded, not what was meant.','Goodhart’s law, exam teaching, MSP and paddy'],
 ['commons','Tragedy of the commons','A shared resource is overused when each user gains privately.','groundwater, fisheries, open-plan fridges'],
 ['network','Network effects','Each new user makes the thing more valuable for the rest.','UPI, telephones, languages'],
 ['lockin','Path dependence','Early choices lock in later ones, even when better options appear.','QWERTY, rail gauges, city layouts'],
 ['unintended','Unintended consequences','A fix creates a new problem somewhere else.','the cobra effect, prohibition'],
 ['armsrace','Arms race','Rivals escalate to keep pace and end up where they started.','advertising, antibiotics, sneaker drops'],
 ['tipping','Tipping point','Slow change crosses a threshold and the system flips.','fashion, ice sheets, revolutions'],
 ['agent','Principal and agent','Whoever acts for you has interests of their own.','CEOs and shareholders, estate agents'],
 ['signal','Costly signals','An expensive display proves what cheap talk cannot.','peacock tails, degrees, luxury brands'],
 ['boom','Boom and bust','Optimism overshoots, then corrects hard.','tulips, dot-com, commodity cycles'],
 ['power','Centre and periphery','Value flows to the centre at the edges’ expense.','empires, platforms and creators'],
 ['tradeoff','Trade-offs','Gaining one thing means giving up another.','speed and safety, growth and equity'],
 ['survivor','Survivorship bias','We study the winners and miss the silent losers.','wartime bombers, startup advice'],
 ['emergence','Emergence','Simple local rules create order nobody designed.','markets, ant colonies, slang'],
 ['diffusion','Spread and adoption','Ideas spread through networks in S-shaped curves.','memes, vaccines, smartphones'],
 ['collective','Collective action','Everyone gains if all act, but each would rather free-ride.','climate, unions, group projects'],
 ['selection','Selection pressure','Whatever survives the filter shapes what comes next.','evolution, algorithms, editors'],
 ['story','Shared stories','A common story coordinates people more than facts do.','nations, brands, money'],
 ['scarcity','Scarcity sets value','What is rare becomes precious; abundance cheapens.','diamonds, attention, water'],
];
const PAT=Object.fromEntries(PATTERNS.map(p=>[p[0],p]));
const pats=r=>(r&&r.patterns||[]).filter(id=>PAT[id]);
function patChips(r,act,sel){const on=new Set(sel||pats(r));return `<div class="pchips" role="group" aria-label="Patterns">${PATTERNS.map(([id,n,line])=>`<button type="button" class="pchip ${on.has(id)?'on':''}" data-act="${act}" data-v="${id}" aria-pressed="${on.has(id)}" title="${esc(line)}">${esc(n)}</button>`).join('')}</div>`}
const linked=(a,b)=>(S.records[a]&&(S.records[a].links||[]).some(l=>l.to===b))||(S.records[b]&&(S.records[b].links||[]).some(l=>l.to===a));
/** The past topic most worth comparing with this one, and why. Far analogies score higher than near ones. */
function rhymeFor(r,skip){const mine=new Set(pats(r)),ai=new Set(r.patAI||[]),tg=new Set((r.tags||[]).map(x=>x.toLowerCase()));let best=null;
 for(const o of recs()){if(o.id===r.id||!taken(o)||linked(r.id,o.id)||(skip&&skip.has(o.id)))continue;let sc=0,why='',pat='';
  for(const p of pats(o))if(mine.has(p)){sc+=5;pat=p}for(const p of pats(o).concat(o.patAI||[]))if(!pat&&(mine.has(p)||ai.has(p))){sc+=2.5;pat=p}
  if((o.synapses||[]).some(x=>x.to===r.id)||(r.synapses||[]).some(x=>x.to===o.id)){sc+=3;why='your AI spotted a link'}
  for(const t of o.tags||[])if(tg.has(t.toLowerCase())){sc+=1.5;why=why||`both involve ${t}`}
  if(zoneOf(o.topic.cat)!==zoneOf(r.topic.cat))sc+=1.2;if(o.topic.cat===r.topic.cat)sc-=.8;if(o.learntAt)sc+=.6;sc+=hashf(r.id+o.id)*.4;
  if(!best||sc>best.sc)best={r:o,sc,pat,why:pat?`both may show ${PAT[pat][1].toLowerCase()}`:why}}
 return best&&best.sc>0.5?best:null}
/** Two topics from different corners of your map, a different pair each day. */
function dailyPair(){const tk=recs().filter(taken);if(tk.length<2)return null;const day=ymd(now());const pairs=[];
 for(let i=0;i<tk.length;i++)for(let j=i+1;j<tk.length;j++){const a=tk[i],b=tk[j];if(linked(a.id,b.id))continue;let sc=hashf(day+a.id+b.id);if(zoneOf(a.topic.cat)!==zoneOf(b.topic.cat))sc+=1;if(a.topic.cat!==b.topic.cat)sc+=.5;if(a.learntAt&&b.learntAt)sc+=.4;pairs.push([sc,a,b])}
 pairs.sort((x,y)=>y[0]-x[0]);return pairs.length?{a:pairs[0][1],b:pairs[0][2]}:null}
function patternEdges(){const by={};for(const r of recs())if(taken(r))for(const p of pats(r))(by[p]=by[p]||[]).push(r.id);const out=[];
 for(const [p,ids] of Object.entries(by))for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)out.push({a:ids[i],b:ids[j],p});return {by,edges:out}}
function patternStats(){const {by}=patternEdges();return Object.entries(by).map(([p,ids])=>({p,ids,cats:new Set(ids.map(id=>S.records[id].topic.cat)).size})).sort((a,b)=>b.cats-a.cats||b.ids.length-a.ids.length)}
function checkPatternTraits(){const st=patternStats();if(st.some(x=>x.cats>=3))unlock('spotter');
 const cross=recs().reduce((a,r)=>a+(r.links||[]).filter(l=>S.records[l.to]&&zoneOf(S.records[l.to].topic.cat)!==zoneOf(r.topic.cat)).length,0);if(cross>=3)unlock('bridge')}

/* Session sidebar: spot a pattern while you read; get pointed at its twin */
function patternSideHTML(r){const mine=pats(r),rh=mine.length?rhymeFor(r):null;
 return `<details class="patbox" ${mine.length||UI.patOpen?'open':''}><summary><b>Spot a pattern</b><span>${mine.length?mine.map(p=>esc(PAT[p][1])).join(', '):'Optional: what does this remind you of?'}</span></summary>
 <p class="mute small">Underneath the details, most topics run on a handful of recurring patterns. Tap any you notice.</p>${patChips(r,'patpick')}
 ${rh?`<div class="rhyme"><p>This rhymes with <b>${esc(rh.r.topic.title)}</b>${rh.why?`: ${esc(rh.why)}`:''}.</p><button class="btn sm" data-act="cmpopen" data-a="${esc(r.id)}" data-b="${esc(rh.r.id)}">Compare them</button></div>`:''}</details>`}

/* Reflect: name the pattern, compare with a twin, say where it breaks */
function patternReflectHTML(r){const mine=pats(r),rh=rhymeFor(r),ai=(r.patAI||[]).filter(p=>PAT[p]),showAI=UI.showPatAI===r.id;
 const cands=recs().filter(x=>taken(x)&&x.id!==r.id).sort((a,b)=>lastTouch(b)-lastTouch(a));
 return `<section class="panel patpanel"><h2>Find the pattern</h2><p class="mute">Comparing two topics side by side is one of the best-tested ways to make an idea transfer. Three small steps.</p>
 <h3><span class="stepn">1</span>What is going on underneath?</h3>${patChips(r,'patpick')}
 ${ai.length&&ST.ai?(mine.length||showAI?`<p class="mute small">${esc(aiName())} saw: ${ai.map(p=>`<b>${esc(PAT[p][1])}</b>`).join(', ')}${mine.length&&ai.some(p=>mine.includes(p))?'. You agree on some.':mine.length?'. A different read; both can be true.':''}</p>`:`<p><button class="lnkbtn" data-act="patai" data-id="${esc(r.id)}">Pick yours first, then see what ${esc(aiName())} saw</button></p>`):''}
 <h3><span class="stepn">2</span>Compare it with another topic</h3>
 ${cands.length?`${rh?`<p>Suggested twin: <b>${esc(rh.r.topic.title)}</b>${rh.why?` (${esc(rh.why)})`:''}. Different subjects make the best comparisons.</p>`:''}
  <div class="acts">${rh?`<button class="btn sm pri" data-act="cmpopen" data-a="${esc(r.id)}" data-b="${esc(rh.r.id)}">Compare with this one</button>`:''}<label class="sr" for="cmp-pick">Or choose another topic</label><select id="cmp-pick" class="cmp-pick" data-f="cmp-pick"><option value="">Or choose another…</option>${cands.map(x=>`<option value="${esc(x.id)}">${esc(x.topic.title.slice(0,80))}</option>`).join('')}</select></div>`
 :`<p class="empty">Your first comparison becomes possible after your next topic.</p>`}
 <h3><span class="stepn">3</span>Your connections</h3>
 ${r.links.length?`<ul class="links">${r.links.map((l,i)=>`<li><strong>${esc(l.title)}${l.pattern&&PAT[l.pattern]?` <em class="ptag">${esc(PAT[l.pattern][1])}</em>`:''}</strong><span>${esc(l.same||l.note)}</span>${l.breaks?`<span class="brk">Where it breaks: ${esc(l.breaks)}</span>`:''}<button class="btn sm ghost" data-act="dellink" data-i="${i}">Remove</button></li>`).join('')}</ul>`:'<p class="mute small">None yet. Each one becomes a path in Synapses.</p>'}</section>`}

/* The compare sheet: the core exercise */
function cmpSheetHTML(s){const d=s.data,A=S.records[d.a],B=S.records[d.b];if(!A||!B)return '<p>Topic not found.</p>';const sel=d.pattern;
 const card=x=>`<div class="cmpcard z${zoneOf(x.topic.cat)}"><div class="cmp-art">${motif(x.topic,{size:'thumb'})}</div><div><p class="meta">${catTag(x.topic.cat)}</p><b>${esc(x.topic.title)}</b><span>${esc(summ(x).slice(0,160))}</span></div></div>`;
 return `<h2 id="sheet-t">Compare two topics</h2><div class="cmpgrid">${card(A)}<span class="cmp-vs" aria-hidden="true">↔</span>${card(B)}</div>
 <form data-form="cmp" novalidate><span class="lab">Which pattern do they share? (optional)</span>${patChips(null,'cmppat',sel?[sel]:[])}
 <label class="lab" for="cmp-same">What is the same underneath?</label><textarea id="cmp-same" name="same" rows="3" maxlength="600" placeholder="In both, …">${esc(d.same||'')}</textarea>
 <label class="lab" for="cmp-breaks">Where does the comparison break?</label><textarea id="cmp-breaks" name="breaks" rows="2" maxlength="400" placeholder="But unlike …">${esc(d.breaks||'')}</textarea>
 <p class="mute small">Saying where it breaks is what stops a clever analogy from becoming a wrong one.</p>
 ${s.err?`<p class="err">${esc(s.err)}</p>`:''}<div class="acts"><button class="btn pri wide">Save the connection</button></div></form>`}

/* Dashboard: one pair a day from different corners of your map */
function pairCardHTML(){const pr=dailyPair();if(!pr)return '';const made=recs().reduce((a,r)=>a+(r.links||[]).length,0);
 return `<section class="paircard"><div class="pc-h"><h2>Connect two</h2><span class="mute small">${made?`${made} connection${made>1?'s':''} made so far`:'A new pair every day'}</span></div>
 <p class="mute">What do these have in common underneath? There is almost always something.</p>
 <div class="pc-pair"><button class="pc-t z${zoneOf(pr.a.topic.cat)}" data-act="entry" data-id="${esc(pr.a.id)}"><i class="zd zd-${zoneOf(pr.a.topic.cat)}"></i>${esc(pr.a.topic.title)}</button><span class="pc-plus" aria-hidden="true">+</span><button class="pc-t z${zoneOf(pr.b.topic.cat)}" data-act="entry" data-id="${esc(pr.b.id)}"><i class="zd zd-${zoneOf(pr.b.topic.cat)}"></i>${esc(pr.b.topic.title)}</button></div>
 <div class="acts"><button class="btn pri" data-act="cmpopen" data-a="${esc(pr.a.id)}" data-b="${esc(pr.b.id)}">Find the link</button></div></section>`}

/* ---------- Shell: navigation and icons ---------- */
const ICON={
 home:'<path d="M12 5.2c-1.1-1.5-3.6-1.7-4.9-.2-1.6-.1-3 1.3-2.8 3-1.4.8-1.8 2.7-.8 4-.7 1.5.2 3.3 1.8 3.6.4 1.6 2.2 2.5 3.7 1.8 1 .9 2.4.9 3 .2.6.7 2 .7 3-.2 1.5.7 3.3-.2 3.7-1.8 1.6-.3 2.5-2.1 1.8-3.6 1-1.3.6-3.2-.8-4 .2-1.7-1.2-3.1-2.8-3-1.3-1.5-3.8-1.3-4.9.2zM12 5.2v12.6M8.4 9.2c1.1.1 2 .9 2.1 2M15.6 9.2c-1.1.1-2 .9-2.1 2M7.6 14.2c.9-.6 2.1-.5 2.9.3M16.4 14.2c-.9-.6-2.1-.5-2.9.3"/>',
 dashboard:'<rect x="3.5" y="3.5" width="10" height="8" rx="2"/><rect x="15.5" y="3.5" width="5" height="8" rx="2"/><rect x="3.5" y="13.5" width="5" height="7" rx="2"/><rect x="10.5" y="13.5" width="10" height="7" rx="2"/>',
 session:'<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9.2M10 2.8h4M18.3 6.4l1.4-1.4"/>',
 synapses:'<circle cx="6" cy="7" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="17.5" r="2.4"/><path d="M8.2 7.8l7.6-1.4M7.3 9l3.6 6.4M16.8 8.1l-3.6 7.3"/>',
 library:'<path d="M5 4.5h3.5v15H5zM10.5 4.5H14v15h-3.5zM16 5.3l3.2-.8 2.6 14.4-3.2.8z"/>',
 insights:'<path d="M4 20V10M9.3 20V4M14.7 20v-7M20 20V8"/>',
 settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2L5.5 5.5"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
 spark:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.8 2.8M15.2 15.2L18 18M18 6l-2.8 2.8M8.8 15.2L6 18"/>',
 external:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
 doc:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6M9 9h2.5"/>',
 check:'<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/>',
 chat:'<path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5H4.5z"/><path d="M8.5 10.5h7"/>',
 infinity:'<path d="M7 9a3 3 0 100 6c2.5 0 4-6 10-6a3 3 0 110 6c-6 0-7.5-6-10-6z"/>',
 paste:'<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 4.5h5v2.5h-5zM9 12h6M9 15.5h4"/>',
};
const icon=(k,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[k]||''}</svg>`;
const NAV=[['home','Home'],['dashboard','Dashboard'],['session','Session'],['synapses','Synapses'],['library','Library'],['insights','Insights']];
const TABS=['home','dashboard','session','synapses','library'];
function buildShell(){
 $('#nav').innerHTML=NAV.map(([k,l])=>`<a href="#${k}" data-r="${k}">${esc(l)}</a>`).join('');
 $('#tabs').innerHTML=TABS.map(k=>`<a href="#${k}" data-r="${k}">${icon(k)}<span>${esc(NAV.find(n=>n[0]===k)[1])}</span></a>`).join('')}
function renderAvatar(){const b=$('#me');if(!b)return;const n=(S.profile.name||'').trim();
 const k=(ACC.on?'a':'g')+(n[0]||'')+(ST.storage?1:0);if(b.dataset.k===k)return;b.dataset.k=k;
 b.innerHTML=ACC.on?`<span class="av" aria-hidden="true">${esc((n[0]||'O').toUpperCase())}</span>`:ST.storage?`<span class="me-in">Sign in</span>`:`<span class="av" aria-hidden="true">${icon('settings')}</span>`;
 b.setAttribute('aria-label',ACC.on?'Settings and account':ST.storage?'Sign in or create an account':'Settings')}

/* ---------- Region names for the brain labels ---------- */
const SHORT={math:'Maths',eng:'Engineering',fashion:'Fashion',vgame:'Video games',media:'Media',city:'Cities',myth:'Religion and myth',phil:'Philosophy',psych:'Psychology',soc:'Society',pol:'Politics',geo:'Geopolitics',hist:'History',india:'India',econ:'Economics',biz:'Business',tech:'Technology',sci:'Science',body:'Body',sport:'Sporting culture',games:'Sport',film:'Cinema',music:'Music',lit:'Literature',art:'Art and design',photo:'Photography',food:'Food',travel:'Geography',net:'Internet culture',law:'Law and ethics',lang:'Language',eco:'Climate',odd:'Rabbit holes'};
const REGION_NAMES=Object.fromEntries(CATS.map(([k,n])=>[k,{cat:n,region:REG[k],short:SHORT[k]||n,extra:''}]));

/* ---------- Home: the brain, full screen ---------- */
let BRAIN=null,spinning=false;
function brainSync(s){const un={},lt={};for(const t of unseen())un[t.cat]=(un[t.cat]||0)+1;const lit=[];
 for(const r of recs())if(r.learntAt){lt[r.topic.cat]=(lt[r.topic.cat]||0)+1;lit.push({id:r.id,cat:r.topic.cat})}
 for(const [k] of CATS)REGION_NAMES[k].extra=`${lt[k]||0} learnt, ${un[k]||0} waiting`;
 if(!BRAIN)return;BRAIN.onPick=cat=>{eggBrainTap();if(!spinning&&ST.loaded)onDraw(cat)};BRAIN.setState({explored:s.ex,lit})}
const zoneOf=k=>ZONE[k]||'B';
function heroHTML(s){const u=unseen().length,cur=currentRec();
 return `<div class="hero-in">
  <h1 class="hl">Curiosity without a curriculum.</h1>
  <p class="hero-sub">${esc(heroLine())}</p>${modeChips()}
  <div class="dock"><button class="fire" data-act="drawmode" aria-keyshortcuts="F" ${!ST.loaded||spinning?'disabled':''}><span class="fire-core" aria-hidden="true"></span><span>${spinning?'Firing…':'Fire a topic'}</span></button><a class="btn dk" href="#dashboard">Go to dashboard</a></div>
  ${cur?`<button class="resume" data-act="cont" data-id="${esc(cur.id)}"><span class="zd zd-${zoneOf(cur.topic.cat)}"></span><span>Continue <b>${esc(cur.topic.title)}</b>${elapsed(cur)?`, ${fmin(elapsed(cur))} in`:''}</span></button>`:''}
  <p class="hero-note">${!ST.loaded?'Opening your archive…':`${(()=>{const fw=freshWeek();return fw&&fw.total?`${fw.total} new topics arrived ${new Date(fw.at).toLocaleDateString('en-GB',{weekday:'long'})}. `:''})()}${u} topics waiting across ${CATS.length} subjects. Tap a region of the brain to draw from it.`}</p>
  ${ACC.on&&!ST.ai&&aiTipsOn()?`<p class="hero-acct hero-ai">${icon('spark')}<span>Briefs are starter versions for now. <button class="lnkbtn" data-act="aiopen" data-ctx="home">Add free AI</button> for full ones.</span></p>`:''}
  ${!ACC.on&&ST.storage?`<p class="hero-acct">Using this browser only. <button class="lnkbtn" data-act="signup">Create an account</button> to keep your notes encrypted and on every device, or <span class="nw"><button class="lnkbtn" data-act="signin">sign in</button>.</span></p>`:''}
 </div>`}
function revealHTML(r){const t=r.topic;
 return `<article class="reveal z${zoneOf(t.cat)}" data-id="${esc(t.id)}" aria-live="polite">
  <button class="x" data-act="dismiss" aria-label="Close">${icon('close')}</button>
  <div class="reveal-art">${motif(t,{size:'card'})}</div>
  <div class="reveal-body"><p class="meta"><span class="subj"><i class="zd zd-${zoneOf(t.cat)}"></i>${esc(CAT[t.cat])}</span><span>${esc(DIFF[t.diff])}</span>${r.fromLater?'<span>From read later</span>':t.src==='ai'?'<span>Suggested by your AI</span>':t.src==='batch'?'<span>This week’s research</span>':''}</p>
  <h2>${esc(t.title)}</h2><p class="hook">${esc(t.hook)}</p>${tagChips(r)}
  <div class="acts"><button class="btn pri" data-act="take" data-id="${esc(t.id)}">Take this one</button><button class="btn" data-act="pass" data-id="${esc(t.id)}">Show another</button><button class="btn ghost bm" data-act="later" data-id="${esc(t.id)}" aria-label="Save this topic to read later"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8v12l-4-3-4 3z"/></svg>Read later</button></div>
  <p class="fine">${r.fromLater?'Back from your read-later list. Take it now, or show another and it stays saved.':(S.meta.passStreak||0)>=3?`Pass number ${S.meta.passStreak}. Interest can\u2019t be forced, only found. Keep going.`:'A topic you pass on leaves discovery but stays in your library.'}</p></div></article>`}
function emptyHTML(){return `<div class="hero-in"><h1 class="hl">You’ve seen every topic here.</h1><p class="hero-sub">${refilling?`${esc(aiName())} is writing a fresh batch. Try again in a moment.`:ST.ai?`Ask ${esc(aiName())} for twenty new ones, checked against everything you’ve seen.`:'New topics arrive every Sunday. Connect an AI in Settings to get more right now.'}</p><div class="dock">${ST.ai?`<button class="fire" data-act="gen" ${refilling?'disabled':''}><span class="fire-core"></span><span>${refilling?'Writing…':'Get 20 new topics'}</span></button>`:`<button class="fire" data-act="aiopen" data-ctx="topics"><span class="fire-core"></span><span>Get new topics with free AI</span></button>`}<a class="btn dk" href="#library">Open my library</a></div></div>`}
function renderHome(){const s=stats();const hr=new Date().getHours();document.body.classList.toggle('night',hr<5||hr>=23);
 const wall=$('#wall');if(wall&&!BRAIN)wall.innerHTML=CATS.map(([k,n])=>`<li data-cat="${k}" class="${s.ex[k]?'ex':''}"><button data-act="drawcat" data-cat="${k}">${esc(n)}</button></li>`).join('');
 brainSync(s);
 const sr=UI.shownId&&S.records[UI.shownId],hero=$('#hero');
 const html=sr&&sr.state==='presented'?revealHTML(sr):UI.empty?emptyHTML():heroHTML(s);
 const was=hero.dataset.k,k=sr&&sr.state==='presented'?'r:'+sr.id:UI.empty?'e':'h';
 hero.innerHTML=html;hero.dataset.k=k;hero.classList.toggle('has-reveal',k.startsWith('r:'));
 if(k!==was&&k.startsWith('r:')&&!RMQ.matches){const el=hero.querySelector('.reveal');el&&el.animate([{transform:'translateY(28px)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})}}
async function onDraw(only){if(!ST.loaded||ST.loadFailed||spinning)return;
 if(route()!=='home'){location.hash='home';await wait(80)}
 UI.shownId=null;UI.empty=false;if(BRAIN)BRAIN.clear();
 const t=pick(only);
 if(!t){UI.empty=true;renderHome();if(ST.ai&&!refilling)refill(20);return}
 const r=present(t);spinning=true;renderHome();
 await spin(t.cat);spinning=false;UI.shownId=r.id;renderHome();prepTopic(r,false);
 if(unseen().length<S.settings.lowWater&&ST.ai&&!refilling)refill(20)}
function spin(target){if(BRAIN)return BRAIN.fire(target);return new Promise(res=>{const keys=CATS.map(c=>c[0]);if(RMQ.matches){markWall(target);return res()}
 let n=0;const steps=15;const tick=()=>{n++;markWall(n>=steps?target:keys[Math.floor(rnd()*keys.length)]);if(n>=steps)return setTimeout(res,320);setTimeout(tick,32+n*n*.6)};tick()})}
const markWall=k=>$$('#wall li').forEach(li=>li.classList.toggle('hit',li.dataset.cat===k));

function freshWeek(){let best=null;for(const b of Object.values(CATALOG.batches)){const w=b.week||b.id;if(b.createdAt&&now()-b.createdAt<8*DAY&&(!best||b.createdAt>best.at))best={week:w,at:b.createdAt}}
 if(!best)return null;const isNew=t=>!!t.batchId&&((CATALOG.batches[t.batchId]||{}).week||t.batchId)===best.week;const left=unseen().filter(isNew);
 const total=Object.values(CATALOG.batches).filter(b=>(b.week||b.id)===best.week).reduce((a,b)=>a+(+b.count||0),0);return {week:best.week,at:best.at,isNew,left:left.length,total}}
function modeChips(){const fw=freshWeek();if(!recs().some(taken)&&!(fw&&fw.left))return '';const last=(S.meta.lastCats||[])[0],ex=explored(),wide=CATS.map(c=>c[0]).filter(k=>unseen().some(t=>t.cat===k)).sort((a,b)=>ex[a]-ex[b])[0];const m=UI.mode||'any';
 const opt=(k,l,sub)=>`<button type="button" role="radio" aria-checked="${m===k}" data-act="hmode" data-v="${k}"><b>${l}</b>${sub?`<span>${esc(sub)}</span>`:''}</button>`;
 return `<div class="modes" role="radiogroup" aria-label="What to fire">${last&&unseen().some(t=>t.cat===last)?opt('deep','Deeper',SHORT[last]):''}${opt('any','Surprise me','')}${fw&&fw.left?opt('new','New this week',fw.left+' waiting'):''}${wide?opt('wide','Wider',SHORT[wide]):''}</div>`}
function drawMode(){const m=UI.mode||'any';if(m==='new'){const fw=freshWeek();if(fw&&fw.left)return onDraw(fw.isNew)}if(m==='deep'){const c=(S.meta.lastCats||[])[0];return onDraw(unseen().some(t=>t.cat===c)?c:undefined)}
 if(m==='wide'){const ex=explored(),w=CATS.map(c=>c[0]).filter(k=>unseen().some(t=>t.cat===k)).sort((a,b)=>ex[a]-ex[b])[0];return onDraw(w)}return onDraw()}
/* ---------- Dashboard ---------- */
function greeting(){const h=new Date().getHours();return h<5?'Up late':h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function vDashboard(){const s=stats(),cur=currentRec(),due=dueList(),recent=recs().sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,6);
 const mx=Math.max(1,...Object.values(s.ex)),first=(S.profile.name||'').trim().split(/\s+/)[0];
 const dseed=new Date().getDate(),hk=k=>(k.charCodeAt(0)*31+k.charCodeAt(1)*7+dseed*13)%97;
 const nz=CATS.map(c=>c[0]).filter(k=>unseen().some(t=>t.cat===k)).sort((a,b)=>s.ex[a]-s.ex[b]||hk(a)-hk(b))[0];
 const moves=[];
 if(nz)moves.push(`<li><span>${s.ex[nz]?`Only ${s.ex[nz]} from <b>${esc(CAT[nz])}</b> so far.`:`Nothing yet from <b>${esc(CAT[nz])}</b>.`}</span><button class="btn sm" data-act="drawcat" data-cat="${nz}">Draw one</button></li>`);
 if(due.length)moves.push(`<li><span>${due.length} learnt topic${due.length>1?'s are':' is'} ready for a short revisit.</span><a class="btn sm" href="#insights">Revisit</a></li>`);
 if(!ST.ai&&aiTipsOn()){const starter=recs().filter(r=>taken(r)&&r.pack&&r.pack.offline).length;moves.unshift(`<li class="aimove"><span>${icon('spark')}${starter?`${starter} of your topics ${starter>1?'are':'is'} on starter briefs. Free Gemini writes full ones in about a minute of setup.`:'Full research briefs, quizzes and feedback are free with Gemini. Setup takes about a minute.'}</span><button class="btn sm pri" data-act="aiopen" data-ctx="dash">Connect free</button></li>`)}
 if(s.explored>1)moves.push(`<li><span>See how your topics connect, and why.</span><a class="btn sm" href="#synapses">Open Synapses</a></li>`);
 if(!ACC.on&&ST.storage)moves.push(`<li><span>Your notes live in this browser only.</span><button class="btn sm" data-act="signup">Create an account</button></li>`);
 const nowP=cur?`<section class="nowcard z${zoneOf(cur.topic.cat)}"><div class="now-art">${motif(cur.topic,{size:'hero'})}</div><div class="now-in">
   <p class="meta">${stTag(status(cur))}${catTag(cur.topic.cat)}</p><h2>${esc(cur.topic.title)}</h2>
   <p class="mute">${elapsed(cur)?fmin(elapsed(cur))+' researched so far.':'Not started yet.'}${cur.notes?' Notes saved.':''}</p>
   <div class="acts"><button class="btn pri" data-act="cont" data-id="${esc(cur.id)}">${status(cur)==='awaiting'||status(cur)==='reflected'?'Reflect on it':'Continue the session'}</button><button class="btn" data-act="reflect" data-id="${esc(cur.id)}">Record what I learnt</button></div></div></section>`
  :`<section class="nowcard none"><div class="now-in"><h2>Nothing on the go.</h2><p class="mute">Fire a topic and you’ll get a research brief and a thirty-minute timer.</p>
   <div class="acts"><button class="btn pri" data-act="draw">Fire a topic</button><label class="pickcat"><span class="sr">Draw from a subject</span><select data-f="pickcat"><option value="">Or pick a subject…</option>${CATS.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select></label></div></div></section>`;
 return `<div class="wrap pad dash">
  <header class="dhead"><h1>${greeting()}${first?', '+esc(first):''}.</h1><p class="mute">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</p></header>
  <div class="dgrid">${nowP}
   <aside class="dstats"><div class="figs"><div class="fg"><b>${s.explored}</b><span>explored</span></div><div class="fg"><b>${s.learnt}</b><span>learnt</span></div><div class="fg"><b>${fmin(s.ms)}</b><span>researching</span></div><div class="fg"><b>${s.week}</b><span>learnt this week</span></div></div>
    <div class="mini" aria-label="Topics explored by subject">${CATS.map(([k,n])=>`<i title="${esc(n)}: ${s.ex[k]}" style="--p:${s.ex[k]?Math.round(25+75*s.ex[k]/mx):0}%;--zc:var(--z${zoneOf(k).toLowerCase()})"></i>`).join('')}</div>
    <p class="mute small">${s.cats} of ${CATS.length} subjects touched. <a href="#insights">Open insights</a></p></aside></div>
  ${pairCardHTML()}
  <div class="dcols"><section><h2>Recent topics</h2>${recent.length?`<ul class="list">${recent.map(rowHTML).join('')}</ul>`:`<p class="empty">Your first topic will appear here.</p>`}</section>
   <section><h2>Next moves</h2>${moves.length?`<ul class="moves">${moves.join('')}</ul>`:`<p class="empty">You’re all caught up.</p>`}</section></div></div>`}

/* ---------- AI connect (Settings and onboarding) ---------- */
function aiTiles(){const d=UI.aiDraft;return `<div class="aipick" role="radiogroup" aria-label="AI provider">${ORDER.map(k=>{const p=PROVIDERS[k];return `<button type="button" role="radio" class="aitile ${d.p===k?'on':''}" aria-checked="${d.p===k}" data-act="aip" data-v="${k}"><b>${esc(p.name)}</b><span>${esc(p.by)}</span>${k==='gemini'?'<em>Free tier</em>':''}</button>`}).join('')}</div>`}
function aiHealthHTML(){const c=aiCfg(),today=new Date().toDateString(),L=AILOG.filter(x=>new Date(x.at).toDateString()===today);
 const by={};L.forEach(x=>{const k=x.model||'(listing models)';by[k]=by[k]||{n:0,bad:0};by[k].n++;if(x.code)by[k].bad++});
 const lastBad=AILOG.find(x=>x.code&&x.code!=='cancelled');const bl=Object.keys(AIBLOCK).filter(blocked);
 return `<div class="aihealth"><h3 class="ai-h">How your AI is doing</h3>
 <label class="ck"><input type="checkbox" data-f="set-aisearch" ${c.search?'checked':''}><span><b>Live web search</b> Finds newer sources but takes one to three minutes, and Gemini\u2019s free plan doesn\u2019t include it for Gemini 3 and newer. Off: research takes seconds and every link is still checked.</span></label>
 <p class="mute small">Main model for research plans: <b>${esc(c.model)}</b>. Quick model for outlines, quizzes and feedback: <b>${esc(c.fast||c.model)}</b>. If one hits its limit, OMNIVORE switches to the other.</p>
 ${Object.keys(by).length?`<table class="ahtab"><thead><tr><th>Model</th><th>Requests today on this device</th><th>Refused</th></tr></thead><tbody>${Object.entries(by).map(([m,v])=>`<tr><td>${esc(m)}</td><td>${v.n}</td><td>${v.bad||''}</td></tr>`).join('')}</tbody></table>`:'<p class="mute small">No requests yet today on this device.</p>'}
 ${bl.length?`<p class="note">Paused until the limit resets: ${bl.map(m=>esc(m.replace('search:','web search on '))).join(', ')}.</p>`:''}
 ${lastBad?`<p class="mute small"><b>Last problem</b>, ${new Date(lastBad.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}: ${esc(lastBad.msg)}</p>`:''}
 ${c.provider==='gemini'?`<p class="mute small">Limits apply per Google Cloud project, not per key, and differ by model. <a href="https://aistudio.google.com/rate-limit" target="_blank" rel="noopener noreferrer">See your limits in AI Studio</a>.</p>`:''}</div>`}
function aiConnectHTML(ctx){const d=UI.aiDraft,c=aiCfg(),P=PROVIDERS[d.p],connected=ST.ai;
 const cur=connected?`<div class="aicur"><span class="ok-dot" aria-hidden="true"></span><p>Connected to <b>${esc(PROVIDERS[c.provider].name)}</b>, model <b>${esc(c.model)}</b>. Your key is ${ACC.on?'stored in your encrypted vault':'saved in this browser'}.</p><div class="acts"><button class="btn sm" data-act="aitestnow">Test it</button><button class="btn sm ghost" data-act="aiforget" data-confirm="Remove the key?">Remove key</button></div></div>`:'';
 return `${cur}${ctx==='panel'?'':(connected?'<p class="mute small">Switch provider or model:</p>':'')+aiTiles()}
 <div class="aistep">${d.p==='gemini'&&!connected?'':`<ol class="steps">${P.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
  <a class="btn keylink" href="${esc(P.keyUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')}Get your ${esc(P.name)} API key</a>
  <p class="mute small">${esc(P.cost)}</p>`}
  <label class="lab" for="ai-key">Paste your ${esc(P.name)} key</label>
  <div class="keyrow"><input id="ai-key" type="password" data-f="ai-key" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" placeholder="${esc(P.keyHint)}" value="${esc(d.key)}"><button type="button" class="btn icon-btn" data-act="peek" data-for="ai-key" aria-label="Show or hide the key">${icon('eye')}</button><button type="button" class="btn" data-act="aipaste">${icon('paste')}Paste</button></div>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}
  ${d.models?`<label class="lab" for="ai-model">Model</label><select id="ai-model" data-f="ai-model">${d.models.map((m,i)=>`<option value="${esc(m.id)}" ${m.id===d.model?'selected':''}>${esc(m.label)}${i===0?' (recommended)':''}</option>`).join('')}</select>
   <div class="acts"><button class="btn pri" data-act="aisave">${connected?'Save and switch':'Connect '+esc(P.name)}</button></div>`
  :`<div class="acts"><button class="btn pri" data-act="aicheck" ${d.busy?'disabled':''}>${d.busy?'Checking the key…':'Check the key'}</button></div>`}
  <details class="fineprint"><summary>What gets sent, and what it costs</summary><p>${esc(P.privacy)}</p><p>Requests go from your browser straight to ${esc(P.by)}. OMNIVORE’s server never sees your key, your prompts or the answers. AI is used only when you take a topic without a ready-made brief, ask for new topics, or press a button that says it uses AI.</p><p>Set a spending limit in your ${esc(P.by)} account if you add credit. AI can be wrong, so check anything important.</p></details>
 </div>`}


/* ---------- AI: perks, the visual guide, gentle nudges ---------- */
const aiTipsOn=()=>S.settings.aiTips!==false;
const AI_PERKS=[['doc','Full research briefs','Questions, searches and key terms written for every topic, not just starter prompts'],['check','A quiz after each topic','Five questions, with an explanation after every answer'],['chat','Honest feedback','On how clearly you explain it, and how you handle an objection'],['synapses','Connections you’d miss','Links between your topics, each with a reason you can say aloud'],['infinity','Topics that don’t run out','Twenty fresh ones whenever you get low']];
const AI_NUDGE={brief:'a full research brief for this topic, with questions, searches and key terms',quiz:'a five-question quiz on this topic, with an explanation after each answer',feedback:'feedback on how accurate, deep and clear your explanation is',chal:'a fair verdict on your reply, and the strongest point to add',syn:'connections between your topics, each with a reason',topics:'twenty fresh topics, checked against everything you’ve seen'};
/** The one nudge used everywhere an AI feature would be. Calm, specific, one tap to act. */
function aiNudge(k,opt){if(ST.ai)return '';const dark=opt&&opt.dark;
 if(!aiTipsOn())return `<p class="mute small">This uses AI. <button class="lnkbtn" data-act="aiopen" data-ctx="${k}">Connect it</button></p>`;
 return `<div class="nudge${dark?' dk':''}" role="note"><span class="nudge-ic">${icon('spark')}</span><p><b>Free with Gemini:</b> ${AI_NUDGE[k]||'more from every topic'}. <span class="nudge-sub">About a minute to set up, no card.</span></p><button class="btn sm" data-act="aiopen" data-ctx="${esc(k)}">Set it up</button></div>`}
const gFrame=(inner,url)=>`<svg viewBox="0 0 200 124" class="gsvg" aria-hidden="true"><rect x="1" y="1" width="198" height="122" rx="12" class="g-frame"/><rect x="1" y="1" width="198" height="20" rx="12" class="g-bar"/><circle cx="12" cy="11" r="2.4" class="g-dot"/><circle cx="20" cy="11" r="2.4" class="g-dot"/><circle cx="28" cy="11" r="2.4" class="g-dot"/>${url?`<rect x="40" y="5" width="120" height="12" rx="6" class="g-url"/><text x="100" y="14" text-anchor="middle" class="g-urlt">${url}</text>`:''}${inner}</svg>`;
const GUIDE=[
 ['Open Google AI Studio and sign in with your Google account.',gFrame(`<circle cx="100" cy="56" r="13" class="g-soft"/><circle cx="100" cy="52" r="5" class="g-line"/><path d="M91 64c2-5 16-5 18 0" class="g-line"/><rect x="66" y="80" width="68" height="20" rx="10" class="g-hot"/><text x="100" y="94" text-anchor="middle" class="g-hott">Sign in</text>`,'aistudio.google.com'),true],
 ['Press Create API key. If it asks about a project, choose Create a new project.',gFrame(`<rect x="12" y="30" width="44" height="6" rx="3" class="g-soft"/><rect x="12" y="42" width="34" height="6" rx="3" class="g-soft"/><rect x="12" y="54" width="40" height="6" rx="3" class="g-soft"/><rect x="66" y="32" width="120" height="30" rx="6" class="g-soft"/><rect x="104" y="72" width="84" height="22" rx="11" class="g-hot"/><text x="146" y="87" text-anchor="middle" class="g-hott">Create API key</text><path d="M150 96l0 16 4-4 3 7 3-1-3-7 6 0z" class="g-cursor"/>`,'aistudio.google.com/apikey')],
 ['Copy the key it shows you, using the copy button next to it.',gFrame(`<rect x="14" y="40" width="172" height="30" rx="7" class="g-soft"/><text x="24" y="59" class="g-key">Key  ••••••••••••••••••</text><rect x="152" y="45" width="26" height="20" rx="6" class="g-hot"/><rect x="159" y="50" width="8" height="10" rx="1.5" class="g-copy"/><rect x="162" y="52" width="8" height="10" rx="1.5" class="g-copy"/><path d="M172 70l0 16 4-4 3 7 3-1-3-7 6 0z" class="g-cursor"/>`,'aistudio.google.com/apikey')],
 ['Come back here and press Paste. OMNIVORE checks the key and picks the best free model.',gFrame(`<text x="16" y="40" class="g-lab">Paste your Gemini key</text><rect x="14" y="46" width="124" height="24" rx="7" class="g-soft"/><text x="24" y="62" class="g-key">••••••••••••••</text><rect x="144" y="46" width="42" height="24" rx="7" class="g-hot"/><text x="165" y="62" text-anchor="middle" class="g-hott">Paste</text><rect x="14" y="80" width="86" height="22" rx="8" class="g-pri"/><text x="57" y="95" text-anchor="middle" class="g-prit">Connect</text>`,'projectomnivore.vercel.app')]];
function guideHTML(){const P=PROVIDERS.gemini;
 return `<ol class="guide" aria-label="How to get a free Gemini key">${GUIDE.map(([t,svg,link],i)=>`<li><figure>${svg}<figcaption><span class="gnum">${i+1}</span><span>${esc(t)}${link?`<a class="btn sm keylink" href="${esc(P.keyUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')}Open Google AI Studio</a>`:''}</span></figcaption></figure></li>`).join('')}</ol>`}
function aiPanelHTML(ctx){const d=UI.aiDraft;
 if(ST.ai)return aiConnectHTML(ctx);
 return `<p class="ai-lede">OMNIVORE works fully without AI. Add Google’s free Gemini and every topic gets more:</p>
 <ul class="perks">${AI_PERKS.map(([ic,t,sub])=>`<li><span class="perk-ic">${icon(ic)}</span><span><b>${t}</b><em>${sub}</em></span></li>`).join('')}</ul>
 <p class="free-line"><span class="ok-dot" aria-hidden="true"></span>Free tier, no card, about a minute. ${ACC.on?'Your key is kept encrypted with your account.':'Your key is saved in this browser.'}</p>
 <h3 class="ai-h">Choose a provider</h3>${aiTiles()}
 ${d.p==='gemini'?`<h3 class="ai-h">How to get your free key</h3>${guideHTML()}`:''}
 ${aiConnectHTML('panel')}`}

/* ---------- Settings ---------- */
function vSettings(sub){const n=recs().length,u=unseen().length;
 const acct=ACC.on?`<p>Signed in as <b>${esc(S.profile.email||'')}</b>. ${ACC.signedOut?'Your session ended on this device. Sign in again to sync.':`Encrypted on this device, then synced${ACC.lastSync?', last at '+new Date(ACC.lastSync).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''}.`}</p>
  <label class="lab" for="set-name">Your name</label><input id="set-name" data-f="set-name" autocomplete="name" value="${esc(S.profile.name)}" maxlength="80">
  <div class="acts">${ACC.signedOut?'<button class="btn pri" data-act="signin">Sign in again</button>':''}<button class="btn" data-act="change">Change email or passphrase</button><button class="btn" data-act="logout">Sign out</button><button class="btn ghost" data-act="logoutall" data-confirm="Sign out on every device?">Sign out everywhere</button></div>
  <p class="mute small">Nobody else can read your notes, name, email or AI key, including whoever runs OMNIVORE. That also means nobody can reset your passphrase: keep your recovery code safe.</p>`
 :ST.storage?`<p>You’re using OMNIVORE without an account, so everything is saved in this browser only${S.secrets&&Object.keys(S.secrets).length?', including your AI key':''}.</p><div class="acts"><button class="btn pri" data-act="signup">Create an account</button><button class="btn" data-act="signin">Sign in</button></div><p class="mute small">An account encrypts your data on your device before it’s uploaded, and keeps it in step on your phone and laptop.</p>`
 :`<p>Accounts aren’t switched on for this site yet, so everything is saved in this browser only. Export a backup now and then.</p>`;
 const tab=['account','ai','prefs','data'].includes(sub)?sub:'account',st=stats(),nm=(S.profile.name||'').trim(),ini=nm?nm.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase():'?',tr=Object.keys(S.meta.traits||{}).length,dl=allDiary().length;
 const days=Math.max(1,Math.round((now()-(S.meta.created||now()))/DAY));
 const NAV=[['account','Account',ACC.on?(ACC.signedOut?'Signed out':'Synced and encrypted'):'This browser only'],['ai','AI',ST.ai?aiName():'Not connected'],['prefs','Preferences',TLAB[S.settings.theme||'system']],['data','Your data','Backup, restore, erase']];
 const show=k=>k===tab?'':' hidden';
 return `<div class="wrap pad settings"><header class="pcard"><span class="pav" aria-hidden="true">${esc(ini)}</span><div class="pid"><h1>${esc(nm||'Your settings')}</h1><p class="mute">${ACC.on?esc(S.profile.email||''):'Guest, saved in this browser'}. With OMNIVORE ${days<2?'since today':days<60?`for ${days} days`:`since ${new Date(S.meta.created).toLocaleDateString('en-GB',{month:'long',year:'numeric'})}`}.</p></div>
  <dl class="pstats"><div><dt>Learnt</dt><dd>${st.learnt}</dd></div><div><dt>Subjects</dt><dd>${st.cats}</dd></div><div><dt>Logged</dt><dd>${dl}</dd></div><div><dt>Traits</dt><dd><a href="#insights/traits">${tr}</a></dd></div></dl></header>
 ${ST.err?`<p class="note">${esc(ST.err)}</p>`:''}
 <div class="setgrid"><nav class="setnav" aria-label="Settings sections">${NAV.map(([k,l,d])=>`<a href="#settings/${k}" ${k===tab?'aria-current="page"':''}><b>${l}</b><span>${esc(d)}</span></a>`).join('')}</nav><div class="setbody">
 <section class="sset"${show('account')} id="s-account"><h2>Account</h2>${acct}</section>
 <section class="sset"${show('ai')} id="s-ai"><h2>AI</h2>${aiPanelHTML('settings')}${ST.ai?aiHealthHTML():''}</section>
 <section class="sset"${show('prefs')} id="s-prefs"><h2>Preferences</h2>
  <span class="lab">Appearance</span><div class="seg3" role="radiogroup" aria-label="Appearance">${THEMES.map(t=>`<button type="button" role="radio" aria-checked="${(S.settings.theme||'system')===t}" data-act="theme" data-v="${t}">${TLAB[t]}</button>`).join('')}</div>
  <label class="ck"><input type="checkbox" data-f="set-rev" ${S.settings.revisions?'checked':''}><span>Gentle revisit prompts 2, 7 and 30 days after I learn a topic</span></label>
  <label class="ck"><input type="checkbox" data-f="set-aitips" ${aiTipsOn()?'checked':''}><span>Show tips about what AI adds</span></label>
  <label class="ck"><input type="checkbox" data-f="set-airemind" ${S.settings.aiRemind!==false?'checked':''}><span>Offer to connect AI when I sign in</span></label>
  <label class="ck"><input type="checkbox" data-f="set-lensOn" ${S.settings.lensOn?'checked':''}><span>Add my perspective note to AI briefs</span></label>
  <textarea rows="3" data-f="set-lens" aria-label="Perspective note">${esc(S.settings.lens)}</textarea>
  <label class="lab" for="set-low">Ask the AI for more topics when fewer than this many are waiting</label><input id="set-low" type="number" min="5" max="150" data-f="set-low" value="${S.settings.lowWater}" class="num">
  <p class="mute small">${n} topics in your history, ${u} waiting in discovery, ${CATALOG.approved.length} from ${Object.keys(CATALOG.batches).length} weekly deliveries.</p>${ST.ai?`<button class="btn sm" data-act="gen" ${refilling?'disabled':''}>${refilling?'Writing new topics…':'Get 20 new topics now'}</button>`:''}</section>
 <section class="sset"${show('data')} id="s-data"><h2>Your data</h2>${installHTML()}${offlineHTML()}
  <p>Download everything as a file you can open or import later. The file isn’t encrypted and leaves out your AI key.</p><div class="acts"><button class="btn" data-act="export">Download a backup</button></div>
  <label class="lab" for="imp-file">Restore from a backup</label><input id="imp-file" type="file" accept=".json,application/json"><textarea id="imp-text" rows="3" placeholder="Or paste backup JSON here"></textarea><div class="acts"><button class="btn" data-act="import" data-confirm="Replace everything with this backup?">Restore and replace</button></div>
  <h3>Erase or delete</h3>
  <p class="mute">Erasing clears your topics, notes and cards but keeps ${ACC.on?'your account':'this browser’s settings'}. ${ACC.on?'Deleting the account removes every byte stored for it on the server.':''}</p>
  <label class="lab" for="erase-text">Type ERASE to confirm erasing</label><input id="erase-text" autocomplete="off"><div class="acts"><button class="btn" data-act="erase">Erase my topics and notes</button>${ACC.on?'<button class="btn danger" data-act="delacct">Delete my account</button>':''}</div>
  <p class="mute small"><a href="/privacy">Privacy notice</a> and <a href="/terms">terms</a>. No ads, no trackers, no analytics.</p></section></div></div></div>`}

/* ---------- Sheets: sign up, sign in, recovery, AI onboarding ---------- */
function openSheet(kind,data){UI.sheet={kind,data:data||{},busy:false,err:''};renderSheet();const sh=$('#sheet');sh.hidden=false;document.body.classList.add('locked');
 UI.sheetReturn=document.activeElement;setTimeout(()=>{const f=sh.querySelector('input:not([type=checkbox]),select,button.pri,button');f&&f.focus()},40)}
function closeSheet(){const sh=$('#sheet');if(sh.hidden)return;if(UI.sheet&&UI.sheet.kind==='code'&&!UI.sheet.data.ack)return toast('Save your recovery code first, then tick the box.');sh.hidden=true;document.body.classList.remove('locked');UI.sheet=null;try{UI.sheetReturn&&UI.sheetReturn.focus()}catch(e){}}
const closeDlg=closeSheet;
function renderSheet(){const s=UI.sheet;if(!s)return;const b=$('#sheetbox');const busy=s.busy,err=s.err?`<p class="err" role="alert">${esc(s.err)}</p>`:'';
 const pw=(id,ac,label,f)=>`<label class="lab" for="${id}">${label}</label><div class="keyrow"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" required ${f?`data-f="${f}"`:''} minlength="${ac==='new-password'?10:1}"><button type="button" class="btn icon-btn" data-act="peek" data-for="${id}" aria-label="Show or hide">${icon('eye')}</button></div>`;
 let h='';
 if(s.kind==='signup'){const g=Object.keys(S.records).length;
  h=`<h2 id="sheet-t">Create your account</h2><p class="mute">Your passphrase encrypts everything on this device before it’s uploaded. Nobody can read it or reset it for you, so you’ll get a recovery code next.</p>
  <form data-form="signup" novalidate><label class="lab" for="su-name">Your name</label><input id="su-name" name="name" autocomplete="name" required maxlength="80" value="${esc(S.profile.name||'')}">
  <label class="lab" for="su-email">Email</label><input id="su-email" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" required>
  ${pw('su-pass','new-password','Passphrase','pass-new')}<div class="meter" id="meter" data-s="0"><i></i><span id="meter-t">At least 10 characters. Four or five random words work well.</span></div>
  <p><button type="button" class="lnkbtn" data-act="suggest">Suggest a passphrase</button></p>
  ${ST.invite?`<label class="lab" for="su-inv">Invite code</label><input id="su-inv" name="invite" autocomplete="off" autocapitalize="characters" required>`:''}
  <label class="ck"><input type="checkbox" name="age" required><span>I’m 18 or older.</span></label>
  <label class="ck"><input type="checkbox" name="agree" required><span>I’ve read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a> and agree to the <a href="/terms" target="_blank" rel="noopener">terms</a>.</span></label>
  ${g?`<p class="mute small">Your ${g} topic${g>1?'s':''} from this browser will move into the account.</p>`:''}
  ${err}<div class="acts"><button class="btn pri wide" ${busy?'disabled':''}>${busy?'Encrypting…':'Create account'}</button></div></form>
  <p class="mute small">Already have one? <button class="lnkbtn" data-act="signin">Sign in</button></p>`}
 else if(s.kind==='signin'){const g=!ACC.on?Object.keys(S.records).length:0;
  h=`<h2 id="sheet-t">${ACC.signedOut?'Sign in again':'Sign in'}</h2>
  <form data-form="signin" novalidate><label class="lab" for="si-email">Email</label><input id="si-email" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" required value="${esc(ACC.signedOut?S.profile.email:'')}">
  ${pw('si-pass','current-password','Passphrase')}
  <label class="ck"><input type="checkbox" name="remember" checked><span>Keep me signed in on this device</span></label>
  ${g?`<label class="ck"><input type="checkbox" name="addGuest" checked><span>Add this browser’s ${g} topic${g>1?'s':''} to my account</span></label>`:''}
  ${err}<div class="acts"><button class="btn pri wide" ${busy?'disabled':''}>${busy?'Unlocking…':'Sign in'}</button></div></form>
  <p class="mute small">Forgot your passphrase? <button class="lnkbtn" data-act="recover">Use your recovery code</button>${ST.storage&&!ACC.on?`. New here? <button class="lnkbtn" data-act="signup">Create an account</button>`:''}</p>`}
 else if(s.kind==='recover'){
  h=s.data.rec?`<h2 id="sheet-t">Choose a new passphrase</h2><p class="mute">Recovered the account for <b>${esc(s.data.rec.data.profile&&s.data.rec.data.profile.email||'')}</b>. Every other device will be signed out.</p>
  <form data-form="rekey" novalidate><label class="lab" for="rk-email">Email</label><input id="rk-email" name="email" type="email" autocomplete="username" required value="${esc(s.data.rec.data.profile&&s.data.rec.data.profile.email||'')}">${pw('rk-pass','new-password','New passphrase','pass-new')}<div class="meter" id="meter" data-s="0"><i></i><span id="meter-t">At least 10 characters.</span></div>
  ${err}<div class="acts"><button class="btn pri wide" ${busy?'disabled':''}>${busy?'Encrypting…':'Save new passphrase'}</button></div></form>`
  :`<h2 id="sheet-t">Use your recovery code</h2><p class="mute">The 24-character code you saved when you created the account.</p>
  <form data-form="recover" novalidate><label class="lab" for="rc-code">Recovery code</label><input id="rc-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX">${err}<div class="acts"><button class="btn pri wide" ${busy?'disabled':''}>${busy?'Checking…':'Continue'}</button></div></form>`}
 else if(s.kind==='code'){
  h=`<h2 id="sheet-t">Save your recovery code</h2><p>This is the only way back in if you forget your passphrase. It won’t be shown again.</p>
  <p class="rcode" id="rcode" aria-label="Recovery code ${esc(s.data.code)}">${s.data.code.split('-').map(g=>`<span>${esc(g)}</span>`).join('<span aria-hidden="true">-</span>')}</p><div class="acts"><button class="btn" data-act="copycode">Copy</button><button class="btn" data-act="dlcode">Download as a file</button></div>
  <label class="ck"><input type="checkbox" data-f="codeack" ${s.data.ack?'checked':''}><span>I’ve saved it somewhere safe, like a password manager.</span></label>
  <div class="acts"><button class="btn pri wide" data-act="codedone" ${s.data.ack?'':'disabled'}>Continue</button></div>`}
 else if(s.kind==='ai'){
  h=`<div class="sheet-top"><h2 id="sheet-t">${ST.ai?'AI is connected':'Add free AI to OMNIVORE'}</h2></div>${aiPanelHTML('sheet')}
  <div class="sheet-foot"><button class="btn wide ${ST.ai?'pri':'ghost-strong'}" data-act="ainotnow">${ST.ai?'Done':'Not now, keep using it without AI'}</button></div>`}
 else if(s.kind==='log'){h=logSheetHTML(s)}
 else if(s.kind==='cmp'){h=cmpSheetHTML(s)}
 else if(s.kind==='change'){
  h=`<h2 id="sheet-t">Change email or passphrase</h2><p class="mute">Your data is re-locked with the new details on this device. Other devices will be signed out.</p>
  <form data-form="change" novalidate><label class="lab" for="ch-email">Email</label><input id="ch-email" name="email" type="email" autocomplete="username" required value="${esc(S.profile.email)}">
  ${pw('ch-old','current-password','Current passphrase')}${pw('ch-new','new-password','New passphrase (or the current one, to change only the email)','pass-new')}<div class="meter" id="meter" data-s="0"><i></i><span id="meter-t"></span></div>
  ${err}<div class="acts"><button class="btn pri wide" ${busy?'disabled':''}>${busy?'Re-encrypting…':'Save changes'}</button></div></form>`}
 else if(s.kind==='delete'){
  h=`<h2 id="sheet-t">Delete your account</h2><p>This permanently removes your account and every byte stored for it on the server: topics, notes, cards and your AI key. It can’t be undone. Download a backup first if you might want your notes.</p>
  <form data-form="delete" novalidate>${pw('de-pass','current-password','Your passphrase')}${err}<div class="acts"><button class="btn danger wide" ${busy?'disabled':''}>${busy?'Deleting…':'Delete my account for good'}</button></div></form>`}
 b.innerHTML=`<button class="x" data-act="closesheet" aria-label="Close">${icon('close')}</button>${h}`}
function syncLogForm(){const s=UI.sheet;if(!s||s.kind!=='log')return;const e=s.data.e,v=id=>{const el=document.getElementById(id);return el?el.value:undefined};
 for(const [id,k] of [['lg-title','title'],['lg-url','url'],['lg-date','date'],['lg-note','note']]){const x=v(id);if(x!==undefined)e[k]=x}const tp=v('lg-topic');if(tp)s.data.rid=tp;
 const nt=(v('lg-tag')||'').trim();if(nt&&!e.tags.some(t=>t.toLowerCase()===nt.toLowerCase()))e.tags.push(nt.slice(0,40))}
async function sheetSubmit(form){const s=UI.sheet;if(!s||s.busy)return;const fd=Object.fromEntries(new FormData(form).entries());
 const req=[...form.querySelectorAll('[required]')].find(el=>el.type==='checkbox'?!el.checked:!String(el.value).trim());
 if(req){s.err=req.type==='checkbox'?'Tick the boxes to continue.':'Fill in every field.';renderSheet();return}
 const bad=m=>{s.busy=false;s.err=m;renderSheet()};
 const em=fd.email!==undefined?C.normEmail(fd.email):'';if(fd.email!==undefined&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))return bad('Enter a valid email address.');
 s.busy=true;s.err='';renderSheet();await wait(30);
 try{
  if(form.dataset.form==='signup'){const st=C.strength(fd['su-pass'],em,fd.name);if(!st.ok)return bad(st.label);
   const res=await doRegister({name:fd.name,email:em,pass:fd['su-pass'],invite:fd.invite});if(!res.ok)return bad(res.message);
   syncAI();render();openSheet('code',{code:res.code})}
  else if(form.dataset.form==='signin'){const res=await doLogin({email:em,pass:fd['si-pass'],remember:!!fd.remember,addGuest:!!fd.addGuest});if(!res.ok)return bad(res.message);
   render();if(!ST.ai&&S.settings.aiRemind!==false){UI.aiDraft.p=aiCfg().provider||'gemini';openSheet('ai',{ctx:'login'});toast('Signed in. Your data is unlocked on this device.')}else{closeSheet();toast('Signed in. Your data is unlocked on this device.')}}
  else if(form.dataset.form==='recover'){const rec=await doRecoverFetch(fd.code).catch(e=>({ok:false,message:e&&e.code==='bad_recovery'?'That doesn’t look like a recovery code. It has 24 letters and numbers.':'That recovery code doesn’t match an account.'}));if(!rec.ok)return bad(rec.message);
   s.busy=false;s.data.rec=rec;renderSheet()}
  else if(form.dataset.form==='rekey'){const st=C.strength(fd['rk-pass'],em);if(!st.ok)return bad(st.label);const res=await doRekey(s.data.rec,em,fd['rk-pass']);if(!res.ok)return bad(res.message);
   closeSheet();toast('New passphrase saved. You’re signed in.');render()}
  else if(form.dataset.form==='change'){if(fd['ch-new']!==fd['ch-old']){const st=C.strength(fd['ch-new'],em,S.profile.name);if(!st.ok)return bad(st.label)}
   const res=await doChange(S.profile.email,fd['ch-old'],em,fd['ch-new']);if(!res.ok)return bad(res.message);closeSheet();toast('Saved. Other devices were signed out.');render()}
  else if(form.dataset.form==='cmp'){s.busy=false;const d=s.data,A=S.records[d.a],B=S.records[d.b];const same=(fd.same||'').trim(),breaks=(fd.breaks||'').trim();if(!A||!B)return bad('Topic not found.');if(same.length<8)return bad('Write a line on what is the same underneath.');
   A.links=A.links||[];A.links.push({to:B.id,title:B.topic.title,note:same.slice(0,600),same:same.slice(0,600),breaks:breaks.slice(0,400),pattern:d.pattern||'',at:now()});
   if(d.pattern){for(const x of [A,B]){x.patterns=pats(x);if(!x.patterns.includes(d.pattern))x.patterns=x.patterns.concat(d.pattern).slice(-4)}persistRec(B)}persistRec(A);
   if(recs().reduce((a,x)=>a+(x.links||[]).length,0)>=5)unlock('connector');checkPatternTraits();UI.sheet=null;closeSheet();render();toast(breaks?'Connection saved, with where it breaks. It is now a path in Synapses.':'Connection saved. It is now a path in Synapses.')}
  else if(form.dataset.form==='log'){s.busy=false;syncLogForm();const d=s.data,e=d.e;const rr=S.records[d.free?(fd.topic||d.rid):d.rid];if(!rr)return bad('Pick a topic.');if(!e.title.trim())return bad('Give it a title.');if(e.url&&!/^https:\/\//.test(e.url))return bad('Links need to start with https://');
   if(d.editing){const i=(rr.diary||[]).findIndex(x=>x.id===e.id);if(i>=0)rr.diary[i]=Object.assign(rr.diary[i],e);persistRec(rr)}else logEntry(rr,{id:e.mid||'',title:e.title.trim(),url:e.url,kind:e.kind,site:e.site||domainOf(e.url),minutes:e.minutes||0},{date:e.date,tags:e.tags,rating:e.rating,note:e.note});
   UI.sheet=null;closeSheet();render();toast(d.editing?'Diary entry saved.':'Logged in your diary.')}
  else if(form.dataset.form==='delete'){const res=await doDelete(fd['de-pass']);if(!res.ok)return bad(res.message);closeSheet();toast('Your account and its data were deleted.')}
 }catch(e){bad('Something went wrong: '+((e&&e.message)||'unknown error')+'. Try again.')}}

/* ---------- AI connect actions ---------- */
async function aiCheck(){const d=UI.aiDraft,key=cleanKey(d.key);d.key=key;
 const bad=keyProblem(key);if(bad){d.err=bad;rerender();return}
 d.busy=true;d.err='';rerender();
 try{const list=await listModels(d.p,key);if(!list.length)throw new AIError('model','This key works but has no text models available.');d.models=list;d.model=list[0].id}
 catch(e){d.err=aiMsg(e)+(e&&e.code==='network'?' Some networks block AI services.':'')}
 finally{d.busy=false;rerender()}}
async function aiSave(){const d=UI.aiDraft;if(!d.models||!d.model)return;S.secrets=Object.assign({},S.secrets,{[d.p]:cleanKey(d.key)});S.settings.ai={provider:d.p,model:d.model,fast:pickFast(d.p,d.models),models:d.models.map(m=>m.id).slice(0,60)};syncAI();persist();
 UI.aiDraft={p:d.p,key:'',models:null,model:'',busy:false,err:''};
 const cur=S.records[S.activeId];const up=cur&&taken(cur)&&!cur.learntAt&&cur.pack&&cur.pack.offline&&!cur.topic.batchId;
 if(UI.sheet&&UI.sheet.kind==='ai'){UI.sheet=null;$('#sheet').hidden=true;document.body.classList.remove('locked')}
 toast(up?`${PROVIDERS[d.p].name} connected. Writing a full brief for \u201c${cur.topic.title.slice(0,60)}\u201d.`:`${PROVIDERS[d.p].name} connected. Full briefs, quizzes and feedback are on.`);
 render();if(up)genPack(cur,true)}
async function aiTestNow(){try{toast('Asking '+aiName()+'…');const v=await ask('Reply with only JSON: {"ok":true,"word":"one interesting English word"}');toast(`${aiName()} answered: ${String(v&&v.word||'ok').slice(0,40)}.`)}catch(e){toast(aiMsg(e))}}
const rerender=()=>{if(UI.sheet)renderSheet();if(route()==='settings')render()};

/* ---------- Routing and rendering ---------- */
const VIEWS={browse:vBrowse,diary:vDiary,dashboard:vDashboard,synapses:vSynapses,reflect:vReflect,session:vSession,wrap:vWrap,library:vLibrary,entry:vEntry,insights:vInsights,settings:vSettings};
const NAVOF={browse:'library',diary:'library',home:'home',dashboard:'dashboard',synapses:'synapses',reflect:'session',session:'session',wrap:'session',library:'library',entry:'library',insights:'insights',settings:'settings'};
const route=()=>{const h=location.hash.slice(1).split('/')[0];return VIEWS[h]||h==='home'?h:'home'};
const subroute=()=>location.hash.slice(1).split('/')[1]||'';
let lastRoute=null;
function render(){const r=route(),a=document.activeElement;let keep=null;
 if(a&&a.id&&a.matches('input,textarea,select')&&!a.closest('#sheet'))keep={id:a.id,s:a.selectionStart,e:a.selectionEnd};
 $$('[data-r]').forEach(x=>x.dataset.r===NAVOF[r]?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 document.body.dataset.route=r;
 $('#v-home').hidden=r!=='home';$('#v-main').hidden=r==='home';
 if(r==='home')renderHome();else{$('#v-main').innerHTML=VIEWS[r](subroute());if(r==='synapses'&&UI.syn.view==='map')mountGraph()}
 banner();setStore();applyTheme();renderAvatar();
 if(keep){const el=document.getElementById(keep.id);if(el){if(el!==document.activeElement)el.focus({preventScroll:true});try{if(keep.s!=null)el.setSelectionRange(keep.s,keep.e)}catch(e){}}}
 updateClock();
 if(r!==lastRoute){const prev=lastRoute;lastRoute=r;if(prev&&r!=='home'&&!RMQ.matches)$('#v-main').animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});}}
function rise(els){if(RMQ.matches)return;[...els].forEach((el,i)=>el.animate&&el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,delay:i*25,easing:'ease-out',fill:'backwards'}))}
const THEMES=['system','light','dark'],TLAB={system:'Match device',light:'Light',dark:'Dark'};
function applyTheme(){const t=S.settings.theme||'system',r=document.documentElement;if(t==='system')delete r.dataset.theme;else r.dataset.theme=t;try{localStorage.setItem('omni-theme',t)}catch(e){}}
function banner(){const b=$('#banner');let msg='',act='';
 if(ST.loadFailed)msg='Your saved data couldn’t be opened, so nothing will be written until it loads. Reload to try again.';
 else if(ACC.on&&ACC.signedOut){msg='Your session ended. Your changes are safe on this device and will sync when you sign in.';act='<button class="btn sm" data-act="signin">Sign in</button>'}
 b.hidden=!msg;b.innerHTML=msg?`<div class="wrap bannerin"><span>${esc(msg)}</span>${act}</div>`:''}
function updateClock(){if(route()!=='session')return;const r=S.records[S.activeId];const dig=$('#dig');if(!r||!dig)return;
 const txt=clockText(r);dig.textContent=txt;const sd=$('#sdig');if(sd)sd.textContent=txt;const m=elapsed(r)/MIN;
 const P=phasesFor(r),M=planMin(r);
 $$('.seg').forEach((seg,i)=>{const [a,b]=P[i];seg.querySelector('i').style.width=Math.max(0,Math.min(1,(m-a)/(b-a)))*100+'%';seg.classList.toggle('now',m>=a&&m<b)});
 const sub=$('#digsub');if(sub)sub.textContent=m>=M?overLine(m,M):r.timer.run?`${P.find(p=>m>=p[0]&&m<p[1])[3]}.`:elapsed(r)?'Paused.':`${M} minutes, four phases. Change the plan above if you need longer.`;
 if(m>=2*M&&r.timer.run)unlock('hyper');}
let toastT,toastH;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;t.classList.remove('out');clearTimeout(toastT);clearTimeout(toastH);toastT=setTimeout(hideToast,Math.min(9000,3200+m.length*30))}
function hideToast(){const t=$('#toast');if(!t||t.hidden)return;t.classList.add('out');clearTimeout(toastH);toastH=setTimeout(()=>{t.hidden=true;t.classList.remove('out')},RMQ.matches?0:260)}
/* ---------- Events ---------- */
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.confirm&&!b.dataset.armed){e.preventDefault();b.dataset.armed='1';b.dataset.orig=b.textContent;b.textContent=b.dataset.confirm;setTimeout(()=>{if(b.isConnected&&b.dataset.armed){delete b.dataset.armed;b.textContent=b.dataset.orig}},4000);return}
 delete b.dataset.armed;const id=b.dataset.id,r=id?S.records[id]:S.records[S.activeId];
 switch(b.dataset.act){
 case 'draw':onDraw();break;
 case 'theme':{S.settings.theme=b.dataset.v||THEMES[(THEMES.indexOf(S.settings.theme||'system')+1)%3];applyTheme();persist('core');render();break}
 case 'drawcat':{const c=b.dataset.cat;if(route()!=='home')location.hash='home';setTimeout(()=>onDraw(c),route()==='home'?0:120);scrollTo(0,0);break}
 case 'take':if(r){r.state='accepted';r.acceptedAt=now();S.activeId=r.id;UI.shownId=null;UI.sview='sources';traitsOnTake(r);persistRec(r);persist('core');genPack(r);ignite(r);location.hash='session'}break;
 case 'pass':if(r&&r.fromLater){toLater(r,true);const k=RS[r.id];if(k&&k.ctl)k.ctl.abort();drawMode();break}if(r){r.state='skipped';r.skippedAt=now();S.meta.passStreak=(S.meta.passStreak||0)+1;const k=RS[r.id];if(k&&k.ctl)k.ctl.abort();persistRec(r);drawMode()}break;
 case 'cont':if(r){S.activeId=r.id;persist('core');const s2=status(r);location.hash=(s2==='awaiting'||s2==='reflected')?'reflect':'session';if(!r.pack)genPack(r)}break;
 case 'reflectgo':if(r){if(!r.researchedAt)r.researchedAt=now();if(r.timer.run){r.timer.acc=elapsed(r);r.timer.run=null}persistRec(r);location.hash='reflect';if(ST.ai&&!r.quiz)makeQuiz(r)}break;
 case 'reflected':if(r){r.reflectedAt=r.reflectedAt?null:now();persistRec(r);render()}break;
 case 'mkquiz':if(r)makeQuiz(r);break;
 case 'gsel':selectNode(id);if(UI.syn.view==='list'&&id){UI.syn.view='map';render()}break;
 case 'gtype':{const v=b.dataset.v;UI.syn.types.has(v)?UI.syn.types.delete(v):UI.syn.types.add(v);UI.syn.path=null;render();break}
 case 'gview':UI.syn.view=b.dataset.v;render();break;
 case 'gfind':if(r)discoverFor(r);break;
 case 'gall':discoverAll();break;
 case 'gtrace':{const a=$('#gp-a').value,c=$('#gp-b').value;UI.syn.path=a===c?null:{a,b:c,hops:trace(a,c)};selectNode(null);break}
 case 'glink':if(r){const to=$('#g-lk-to').value,note=$('#g-lk-note').value.trim();if(!note){toast('Write a line on how they connect.');break}const tt=topicById(to);r.links.push({to,title:tt?tt.title:'',note:note.slice(0,600),at:now()});if(recs().reduce((a,x)=>a+(x.links||[]).length,0)>=5)unlock('connector');persistRec(r);toast('Connection saved.');render()}break;
 case 'qpick':if(r&&r.quiz){const q=r.quiz.qs[+b.dataset.q];if(q&&q.pick==null){q.pick=+b.dataset.o;if(r.quiz.qs.every(x=>x.pick!=null)){r.quiz.score=r.quiz.qs.filter(x=>x.pick===x.answer).length;r.quiz.doneAt=now();if(!r.reflectedAt)r.reflectedAt=now();autoSyn(r)}persistRec(r);render()}}break;
 case 'chal':if(r)judgeChallenge(r,challengeFor(r));break;
 case 'savelink':if(r){const to=$('#lk-to').value,note=$('#lk-note').value.trim();if(!note){toast('Write a line on how they connect.');break}const tt=topicById(to);r.links.push({to,title:tt?tt.title:'',note:note.slice(0,600),at:now()});if(recs().reduce((a,x)=>a+(x.links||[]).length,0)>=5)unlock('connector');persistRec(r);toast('Connection saved.');render()}break;
 case 'dellink':if(r){r.links.splice(+b.dataset.i,1);persistRec(r);render()}break;
 case 'takeid':{const t=topicById(id);if(t&&!S.records[id]){const nr2=present(t);nr2.state='accepted';nr2.acceptedAt=now();S.activeId=nr2.id;UI.sview='sources';traitsOnTake(nr2);persistRec(nr2);persist('core');genPack(nr2);ignite(nr2);location.hash='session';render();scrollTo(0,0)}break}
 case 'reflect':if(r){closeDlg();S.activeId=r.id;if(!r.studied)r.studied=ymd(now());persist('core');location.hash='wrap';render()}break;
 case 'takerec':if(r){r.state='accepted';r.acceptedAt=r.acceptedAt||now();S.activeId=r.id;persistRec(r);persist('core');location.hash='session';if(!r.pack)genPack(r)}break;
 case 'revisit':if(r){r.revisits.push(now());r.state='accepted';S.activeId=r.id;persistRec(r);persist('core');location.hash='session';if(!r.pack)genPack(r)}break;
 case 'entry':UI.viewId=id;closeDlg();location.hash==='#entry'?render():location.hash='entry';scrollTo(0,0);break;
 case 'start':if(r){if(!r.timer.run)r.timer.run=now();r.startedAt=r.startedAt||now();persistRec(r);render()}break;
 case 'pause':if(r){r.timer.acc=elapsed(r);r.timer.run=null;persistRec(r);render()}break;
 case 'reset':if(r){r.timer={acc:0,run:null};r.minutes=null;persistRec(r);render()}break;
 case 'regen':if(r)genPack(r,true);break;
 case 'later':if(r){const fromHero=UI.shownId===r.id;if(r.timer&&r.timer.run){r.timer.acc=elapsed(r);r.timer.run=null}toLater(r,false);if(S.activeId===r.id){S.activeId=null;persist('core')}
   toast('Saved to read later. It will come back in a future draw, and it is in My Library.');unlock('bookmarker');
   if(fromHero){UI.shownId=null;drawMode()}else if(route()==='session'){location.hash='home'}else render()}break;
 case 'unlater':if(r){r.state=r.acceptedAt?'accepted':'skipped';r.laterAt=null;r.fromLater=false;persistRec(r);toast('Removed from read later.');render()}break;
 case 'skiptopic':if(r){if(r.timer.run){r.timer.acc=elapsed(r);r.timer.run=null}r.state='skipped';r.skippedAt=now();S.activeId=null;persistRec(r);persist('core');location.hash='home'}break;
 case 'close':closeDlg();break;
 case 'conf':if(r){const n=+b.dataset.n;r.confidence=r.confidence===n?0:n;persistRec(r);render()}break;
 case 'discussed':if(r){r.discussedAt=r.discussedAt?null:now();persistRec(r);render()}break;
 case 'learnt':if(r){if(r.learntAt){r.learntAt=null;persistRec(r);render()}else{r.learntAt=now();r.studied=r.studied||ymd(now());if(r.timer.run){r.timer.acc=elapsed(r);r.timer.run=null}if(!r.card&&hasMaterial(r))setTimeout(()=>buildCard(r),0);autoSyn(r);if(r.topic.diff===3)unlock('deepend');persistRec(r);render();setTimeout(()=>{const n=$('#nextup');if(n){n.scrollIntoView({behavior:RMQ.matches?'auto':'smooth',block:'start'});const f=n.querySelector('.nx.pri');f&&f.focus({preventScroll:true})}},60)}}break;
 case 'card':if(r)buildCard(r);break;
 case 'feedback':if(r)getFeedback(r);break;
 case 'libst':UI.lib.st=b.dataset.v;render();break;
 case 'revised':if(r){r.revisions.push(now());persistRec(r);toast('Nice. Next revisit is scheduled.');render()}break;
 case 'revskip':if(r){r.revisions.push(-now());persistRec(r);render()}break;
 case 'gen':refill(20,true);break;
 case 'export':{downloadFile('omnivore-backup-'+ymd(now())+'.json',JSON.stringify(exportObj(),null,1),'application/json');toast('Backup downloaded. It isn’t encrypted, so keep it somewhere safe.');break}
 case 'copyjson':{const json=JSON.stringify(exportObj());copyText(json,null).then(ok=>{if(!ok){UI.exportText=json;render()}});break}
 case 'import':{const t=$('#imp-text').value.trim();if(!t){toast('Choose a file or paste backup JSON first.');break}doImport(t);break}
 case 'erase':if($('#erase-text').value.trim()==='ERASE')eraseAll();else toast('Type ERASE in the box to confirm.');break;
 case 'drawmode':drawMode();break;
 case 'install':if(INST.evt){INST.evt.prompt();INST.evt.userChoice.finally(()=>{INST.evt=null;render()})}break;
 case 'offsave':swSaveAll();render();break;
 case 'patpick':{const rr=S.records[S.activeId];if(!rr)break;const v=b.dataset.v;rr.patterns=pats(rr);rr.patterns=rr.patterns.includes(v)?rr.patterns.filter(x=>x!==v):rr.patterns.concat(v).slice(-4);UI.patOpen=true;persistRec(rr);checkPatternTraits();render();break}
 case 'patai':UI.showPatAI=b.dataset.id;render();break;
 case 'cmpopen':openSheet('cmp',{a:b.dataset.a,b:b.dataset.b,pattern:'',same:'',breaks:''});break;
 case 'cmppat':if(UI.sheet&&UI.sheet.kind==='cmp'){const d=UI.sheet.data;d.same=($('#cmp-same')||{}).value||d.same;d.breaks=($('#cmp-breaks')||{}).value||d.breaks;d.pattern=d.pattern===b.dataset.v?'':b.dataset.v;renderSheet()}break;
 case 'gpat':UI.syn.pat=UI.syn.pat===b.dataset.v?null:b.dataset.v;selectNode(UI.syn.sel);break;
 case 'bfresh':UI.browse.fresh=!UI.browse.fresh;UI.browse.n=40;render();break;
 case 'bmore':UI.browse.n+=40;render();break;
 case 'hmode':UI.mode=b.dataset.v;renderHome();break;
 case 'plan':if(r){r.plan={minutes:+b.dataset.v,user:true};persistRec(r);render()}break;
 case 'sview':UI.sview=b.dataset.v;render();break;
 case 'landedok':UI.landed=null;UI.fresh=null;render();break;
 case 'deepgo':if(r&&ST.ai){const kk=RS[r.id];if(kk){clearTimeout(kk.retryT);kk.tries=0}if(!(r.research&&r.research.library))r.research=null;UI.landed=null;runDeep(r,true);render()}else openSheet('ai',{ctx:'brief'});break;
 case 'matopen':if(r){r.opened=(r.opened||0)+1;if(r.opened>=6)unlock('tabs');persistRec(r)}break;
 case 'matdone':{const m=r&&(r.materials||[]).find(x=>x.id===b.dataset.mid);if(!m)break;const ex=(r.diary||[]).find(d=>d.mid===m.id);
  if(ex){r.diary=r.diary.filter(d=>d!==ex);persistRec(r);toast('Removed from your diary.')}else{logEntry(r,m);toast(`Logged in your diary: ${m.title.slice(0,50)}. Tap “Log with notes” to rate it.`)}render();break}
 case 'matlog':{const m=r&&(r.materials||[]).find(x=>x.id===b.dataset.mid);if(!m)break;const ex=(r.diary||[]).find(d=>d.mid===m.id);
  openSheet('log',{rid:r.id,topicTitle:r.topic.title,editing:!!ex,e:ex?clone(ex):{mid:m.id,title:m.title,url:m.url,kind:m.kind,site:m.site,minutes:m.minutes,date:ymd(now()),tags:autoTags(r,m),rating:0,note:''}});break}
 case 'logother':{const cur=currentRec()||recs().filter(taken).sort((a,b)=>lastTouch(b)-lastTouch(a))[0];if(!cur){toast('Take a topic first, then log what you find for it.');break}
  openSheet('log',{rid:cur.id,topicTitle:'',free:true,isNew:true,e:{title:'',url:'',kind:'watch',date:ymd(now()),tags:autoTags(cur,{kind:'watch',url:'',site:''}).filter(t=>t!=='video'),rating:0,note:''}});break}
 case 'logedit':{const rr=S.records[b.dataset.id],e=rr&&(rr.diary||[]).find(d=>d.id===b.dataset.e);if(e)openSheet('log',{rid:rr.id,topicTitle:rr.topic.title,editing:true,e:clone(e)});break}
 case 'lgkind':if(UI.sheet){UI.sheet.data.e.kind=b.dataset.v;syncLogForm();renderSheet()}break;
 case 'lgrate':if(UI.sheet){const v=+b.dataset.v;UI.sheet.data.e.rating=UI.sheet.data.e.rating===v?0:v;syncLogForm();renderSheet()}break;
 case 'lgtagx':if(UI.sheet){UI.sheet.data.e.tags.splice(+b.dataset.i,1);syncLogForm();renderSheet()}break;
 case 'lgdel':{const d=UI.sheet&&UI.sheet.data,rr=d&&S.records[d.rid];if(rr){rr.diary=(rr.diary||[]).filter(x=>x.id!==d.e.id);persistRec(rr)}UI.sheet=null;closeSheet();render();toast('Removed from your diary.');break}
 case 'dtag':UI.diary=UI.diary||{q:'',tag:''};UI.diary.tag=b.dataset.v;render();break;
 case 'nextfire':location.hash='home';setTimeout(()=>onDraw(),120);break;
 case 'deeper':location.hash='home';setTimeout(()=>onDraw(b.dataset.cat),120);break;
 case 'synsel':UI.syn.sel=b.dataset.id;location.hash='synapses';break;
 case 'instab':UI.insTab=b.dataset.v;render();break;
/*NEWCASES*/
 case 'signup':if(!ST.storage){toast('Accounts aren’t switched on for this site yet.');break}openSheet('signup');break;
 case 'signin':if(!ST.storage){toast('Accounts aren’t switched on for this site yet.');break}openSheet('signin');break;
 case 'me':if(ACC.on)location.hash='settings';else if(ST.storage)openSheet('signin');else location.hash='settings';break;
 case 'recover':openSheet('recover');break;
 case 'change':openSheet('change');break;
 case 'delacct':openSheet('delete');break;
 case 'logout':doLogout(false).then(()=>toast('Signed out. This device no longer holds your data.'));break;
 case 'logoutall':doLogout(true).then(()=>toast('Signed out on every device.'));break;
 case 'closesheet':if(UI.sheet&&UI.sheet.kind==='code'&&UI.sheet.data.ack){UI.sheet.data.ack=true}closeSheet();break;
 case 'peek':{const el=document.getElementById(b.dataset.for);if(el){el.type=el.type==='password'?'text':'password';b.setAttribute('aria-pressed',el.type==='text')}break}
 case 'suggest':{const el=$('#su-pass');if(el){el.value=C.generatePassphrase(5);el.type='text';el.dispatchEvent(new Event('input',{bubbles:true}));toast('Suggested a five-word passphrase. Save it in your password manager.')}break}
 case 'copycode':copyText(UI.sheet.data.code,null);break;
 case 'dlcode':downloadFile('omnivore-recovery-code.txt',`OMNIVORE recovery code\n\n${UI.sheet.data.code}\n\nAccount: ${S.profile.email}\nUse it on the sign-in screen under "Use your recovery code" if you forget your passphrase.\nAnyone with this code and your email can reset your passphrase, so keep it private.\n`,'text/plain');break;
 case 'codedone':if(UI.sheet&&UI.sheet.data.ack){UI.aiDraft.p='gemini';if(ST.ai)closeSheet();else openSheet('ai',{ctx:'signup'})}break;
 case 'aip':UI.aiDraft={p:b.dataset.v,key:'',models:null,model:'',busy:false,err:''};rerender();setTimeout(()=>{const k=$('#ai-key');k&&k.focus()},30);break;
 case 'aicheck':aiCheck();break;
 case 'aiopen':UI.aiDraft.p=aiCfg().provider||UI.aiDraft.p||'gemini';openSheet('ai',{ctx:b.dataset.ctx||''});break;
 case 'ainotnow':{const was=UI.sheet&&UI.sheet.data.ctx;closeSheet();if(!ST.ai&&(was==='login'||was==='signup'))toast('Everything works without AI. You can add it any time from Settings.');break}
 case 'aipaste':navigator.clipboard&&navigator.clipboard.readText?navigator.clipboard.readText().then(t=>{UI.aiDraft.key=cleanKey(t);UI.aiDraft.err='';rerender();if(UI.aiDraft.key)aiCheck()}).catch(()=>{const k=$('#ai-key');k&&k.focus();toast('Long-press the box and choose Paste.')}):($('#ai-key')||{}).focus?.();break;
 case 'aisave':aiSave();break;
 case 'aiforget':{const p=aiCfg().provider;if(p){delete S.secrets[p];S.settings.ai={provider:'',model:''};syncAI();persist();toast('Key removed.');rerender()}break}
 case 'aitestnow':aiTestNow();break;
 case 'dismiss':UI.shownId=null;if(BRAIN)BRAIN.clear();renderHome();break;
 case 'jumpnotes':{e.preventDefault();const n=$('#notes');if(n){n.scrollIntoView({behavior:RMQ.matches?'auto':'smooth',block:'center'});setTimeout(()=>n.focus({preventScroll:true}),350)}break}
 }});
document.addEventListener('input',e=>{const el=e.target,f=el.dataset&&el.dataset.f;if(!f)return;const r=S.records[S.activeId];
 if(f==='notes'&&r){r.notes=el.value;const s=$('#notesState');if(s)s.textContent='Saving…';later('n',()=>{persistRec(r);const s2=$('#notesState');if(s2)s2.textContent='Saved.'})}
 else if(f==='challenge'&&r){r.challengeReply=el.value;later('c',()=>persistRec(r))}
 else if(f==='selfck'&&r){r.selfcheck=r.selfcheck||[];r.selfcheck[+el.dataset.i]=el.checked;if(!r.reflectedAt&&r.selfcheck.filter(Boolean).length>=2)r.reflectedAt=now();persistRec(r)}
 else if(f.startsWith('refl.')&&r){r.refl[f.slice(5)]=el.value;later('r',()=>{persistRec(r);if(f==='refl.explain'&&el.value.trim().split(/\s+/).length>=120)unlock('infodump')})}
 else if(f==='minutes'&&r){r.minutes=el.value===''?null:Math.max(0,Math.min(900,Math.round(+el.value)||0));later('m',()=>persistRec(r))}
 else if(f==='studied'&&r){r.studied=el.value||null;later('d',()=>persistRec(r))}
 else if(f==='g-q'){UI.syn.q=el.value;applyHL()}
 else if(f==='lib-q'){UI.lib.q=el.value;render()}else if(f==='lib-cat'){UI.lib.cat=el.value;render()}
 else if(f==='set-rev'){S.settings.revisions=el.checked;persist('core')}
 else if(f==='set-low'){const v=Math.round(+el.value);if(v>=5&&v<=150){S.settings.lowWater=v;later('s',()=>persist('core'))}}
 else if(f==='set-lensOn'){S.settings.lensOn=el.checked;persist('core')}
 else if(f==='set-lens'){S.settings.lens=el.value;later('s',()=>persist('core'))}});
const timers={};function later(k,f,ms=900){clearTimeout(timers[k]);timers[k]=setTimeout(f,ms)}
document.addEventListener('input',e=>{const el=e.target,f=el.dataset&&el.dataset.f;if(!f)return;
 if(f==='pass-new'){const form=el.form,st=C.strength(el.value,form&&form.email?form.email.value:'',form&&form.name&&form.name.value);const m=$('#meter');if(m){m.dataset.s=st.score;const t=$('#meter-t');if(t)t.textContent=st.label||'At least 10 characters. Four or five random words work well.'}}
 else if(f==='ai-key'){UI.aiDraft.key=el.value;if(UI.aiDraft.models){UI.aiDraft.models=null;UI.aiDraft.model='';rerender()}else if(UI.aiDraft.err){UI.aiDraft.err='';}}
 else if(f==='ai-model'){UI.aiDraft.model=el.value}
 else if(f==='codeack'&&UI.sheet){UI.sheet.data.ack=el.checked;const bt=$('[data-act=codedone]');if(bt)bt.disabled=!el.checked}
 else if(f==='set-aisearch'){aiCfg().search=el.checked;persist();render()}
 else if(f==='cmp-pick'){const rr=S.records[S.activeId];if(rr&&el.value){const v=el.value;el.value='';openSheet('cmp',{a:rr.id,b:v,pattern:'',same:'',breaks:''})}}
 else if(f==='browse-q'){UI.browse.q=el.value;UI.browse.n=40;eggSearch(el.value);later('bq',render,250)}
 else if(f==='browse-cat'){UI.browse.cat=el.value;UI.browse.n=40;render()}
 else if(f==='diary-q'){UI.diary=UI.diary||{q:'',tag:''};UI.diary.q=el.value;later('dq',render)}
 else if(f==='set-aitips'){S.settings.aiTips=el.checked;persist();render()}
 else if(f==='set-airemind'){S.settings.aiRemind=el.checked;persist()}
 else if(f==='set-name'){S.profile.name=el.value.slice(0,80);later('nm',()=>{persist();renderAvatar()})}
 else if(f==='pickcat'&&el.value){const c=el.value;el.value='';onDraw(c)}});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(f){e.preventDefault();sheetSubmit(f)}});
document.addEventListener('change',e=>{const el=e.target;if(el.id==='imp-file'&&el.files&&el.files[0]){if(el.files[0].size>20e6){toast('That file is too large to be a backup.');return}const fr=new FileReader();fr.onload=()=>{$('#imp-text').value=String(fr.result);toast('Backup loaded. Press "Restore and replace".')};fr.readAsText(el.files[0])}});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
$('#toast').addEventListener('click',hideToast);
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('patbox'))UI.patOpen=t.open},true);
addEventListener('keydown',e=>{
 if(e.target&&e.target.id==='lg-tag'&&(e.key==='Enter'||e.key===',')){e.preventDefault();syncLogForm();e.target.value='';renderSheet();setTimeout(()=>{const x=$('#lg-tag');x&&x.focus()},10);return}
 if(e.key==='Escape'&&!$('#sheet').hidden){closeSheet();return}
 if(!$('#sheet').hidden&&e.key==='Tab'){const f=[...$('#sheet').querySelectorAll('a[href],button:not([disabled]),input,select,textarea,summary')].filter(x=>x.offsetParent);if(f.length){const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
 const t=e.target;if(e.ctrlKey||e.metaKey||e.altKey||(t&&t.matches&&t.matches('input,textarea,select,[contenteditable]')))return;
 if((e.key==='f'||e.key==='F')&&route()==='home'&&$('#sheet').hidden){e.preventDefault();onDraw()}});
addEventListener('hashchange',()=>{if(UI.sheet&&UI.sheet.kind!=='code')closeSheet();render();if(!location.hash.includes('/'))scrollTo(0,0)});
addEventListener('pagehide',()=>{for(const k of Object.keys(timers))clearTimeout(timers[k]);const r=S.records[S.activeId];if(r&&ACC.dirty)saveNow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ACC.dirty)flush()}else if(ACC.on&&now()-ACC.lastPull>30000){ACC.lastPull=now();pull(false)}});
addEventListener('online',()=>{setStore();if(ACC.dirty)saveNow();else if(ACC.on)pull(false)});
addEventListener('offline',()=>setStore(ACC.on?'offline':''));
setInterval(updateClock,1000);

/* ---------- Easter eggs: small rewards for curiosity, scattered on purpose ---------- */
const FACTS=[
 'Honey found in ancient Egyptian tombs was still edible thousands of years later.',
 'Octopuses have three hearts and blue blood.',
 'A day on Venus is longer than its year.',
 'The Eiffel Tower grows about 15 cm taller in summer as the iron expands.',
 'Bananas are berries; strawberries are not, botanically speaking.',
 'Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.',
 'Oxford University was teaching before the Aztec capital Tenochtitlan was founded.',
 'Sharks are older than trees.',
 'The shortest war on record, between Britain and Zanzibar in 1896, lasted under an hour.',
 'Wombats produce cube-shaped droppings.',
 'There are more possible games of chess than atoms in the observable universe.',
 'The word "robot" comes from the Czech robota, meaning forced labour, from Karel Čapek’s 1920 play.',
 'Chess as we know it grew from chaturanga, played in India around the 6th century.',
 'Snakes and ladders began in India as Moksha Patam, a game about virtue and vice.',
 'The number system you use every day, with zero, came from India via Arabic scholars.',
 'Sushruta described plastic surgery of the nose in ancient India.',
 'Aryabhata estimated the length of the year and taught that the Earth rotates, in 499 CE.',
 'Shampoo comes from the Hindi chāmpo, to press or knead.',
 'Jungle, bungalow, pyjamas and thug all came into English from Indian languages.',
 'The Indian national anthem and Bangladesh’s were both written by Rabindranath Tagore.',
 'Light from the Sun takes about eight minutes to reach you.',
 'Your stomach lining renews itself every few days so it does not digest itself.',
 'Humans share roughly 60 per cent of their genes with bananas, by one common estimate.',
 'The Great Wall of China is not visible to the naked eye from the Moon.',
 'A group of flamingos is called a flamboyance.',
 'Lightning strikes the Earth around 40 to 50 times a second.',
 'The first webcam watched a coffee pot at the University of Cambridge.',
 'The first item sold on eBay was a broken laser pointer.',
 'The QWERTY layout is from the 1870s, designed for mechanical typewriters.',
 'The @ sign is called a snail in Italian and a monkey’s tail in Dutch.',
 'Saturn would float in a bath big enough to hold it: its average density is below water’s.',
 'A teaspoon of neutron star would weigh billions of tonnes.',
 'Hippos cannot swim; they walk or bounce along the bottom.',
 'Sea otters hold hands while sleeping so they don’t drift apart.',
 'Kerala’s Kalaripayattu is often called one of the oldest surviving martial arts.',
 'The Kumbh Mela has been photographed from space.',
 'Mawsynram in Meghalaya is among the wettest places on Earth.',
 'Shakespeare and Cervantes are both recorded as dying on 23 April 1616, but on different calendars.',
 'Ketchup was sold as medicine in the United States in the 1830s.',
 'The oldest known recipe is for beer, from ancient Mesopotamia.',
 'Coffee was first drunk in Yemen’s Sufi monasteries to stay awake for night prayers.',
 'Tea was a luxury in Britain before it became the national drink.',
 'The modern Olympic flag’s colours, with white, include a colour from every nation’s flag at the time.',
 'Pluto has not completed a single orbit of the Sun since its discovery in 1930.',
 'A cloud can weigh hundreds of tonnes.',
 'The Amazon rainforest produces much of its own rainfall.',
 'Some bamboo species can grow nearly a metre in a day.',
 'Crows can recognise individual human faces and remember them for years.',
 'Elephants can tell human languages apart by voice, according to research in Kenya.',
 'Venice is built on millions of wooden piles driven into the lagoon bed.',
 'Istanbul is the only major city that sits on two continents.',
 'Russia spans eleven time zones.',
 'Canada has more lakes than the rest of the world combined.',
 'The Dead Sea is so salty you float without trying.',
 'Bollywood makes more films a year than Hollywood.',
 'The first feature film made in India, Raja Harishchandra, was released in 1913.',
 'Ramanujan’s 1729, the "taxicab number", is the smallest number expressible as a sum of two cubes in two ways.',
 'In a room of 23 people, two probably share a birthday.',
 'Zero was not accepted in Europe for centuries; some cities banned the new numerals in ledgers.',
 'The word "algorithm" comes from the name of the Persian mathematician al-Khwarizmi.',
 'The Rosetta Stone carries the same decree in three scripts.',
 'Some of the Dead Sea Scrolls were first offered for sale in a newspaper advert.',
 'The Antikythera mechanism, over 2,000 years old, is called the first analogue computer.',
 'The longest-running experiment, the pitch drop, has seen fewer than ten drops since 1927.',
 'Hot water can, under some conditions, freeze faster than cold: the Mpemba effect.',
 'A day was about 22 hours long when dinosaurs first appeared, because the Earth spun faster.',
 'The Moon drifts away from the Earth by about 3.8 cm a year.',
 'Speed-reading claims fail tests: comprehension drops as speed rises.',
 'You cannot hum while holding your nose closed.',
 'Butterflies taste with their feet.',
];
const pickFact=(seed)=>FACTS[(seed==null?Math.floor(Math.random()*FACTS.length):seed)%FACTS.length];
const DAYS={'01-01':'A new year. The Gregorian calendar has been in use since 1582, though Britain waited until 1752.','02-28':'National Science Day in India: C. V. Raman announced the Raman effect on this day in 1928.','02-29':'Leap day. Without it, the calendar would drift about a quarter of a day each year.','03-14':'Pi Day: 3.14159… and also Albert Einstein’s birthday.','04-12':'On this day in 1961 Yuri Gagarin became the first person in space, in a flight of 108 minutes.','04-23':'World Book Day, chosen partly because Shakespeare and Cervantes are both recorded as dying on 23 April 1616.','06-21':'Around the longest day of the year in the northern hemisphere, and International Day of Yoga.','07-20':'On this day in 1969, people walked on the Moon for the first time.','09-05':'Teachers’ Day in India, on the birthday of philosopher and president S. Radhakrishnan.','11-07':'C. V. Raman was born on this day in 1888.','12-22':'National Mathematics Day in India, on Srinivasa Ramanujan’s birthday.','12-03':'The first text message, "Merry Christmas", was sent on this day in 1992.'};
function dayMoment(){const d=new Date(),k=`${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return DAYS[k]||''}
function eggToast(t){let el=$('#egg');if(!el){el=document.createElement('div');el.id='egg';el.className='egg';el.setAttribute('role','status');document.body.appendChild(el)}
 el.innerHTML=`<span aria-hidden="true">✦</span><span>${esc(t)}</span>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),500)},6500)}
const EGGS={brainTaps:[],konami:[],idleT:0};
function eggsInit(){
 // a note for whoever opens the console
 try{console.log('%cOMNIVORE','font:800 22px sans-serif;color:#f26db8','\nCurious enough to open the console? You’re our kind of person.\nNo framework, no trackers, no analytics. Your notes are encrypted before they leave this device.\nFact for the road: '+pickFact())}catch(e){}
 // the logo knows things
 const logo=$('.mark');if(logo){let n=0;logo.addEventListener('mouseenter',()=>{logo.title=pickFact(n++)})}
 // Konami code: an old cheat code from 1986
 const K=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
 addEventListener('keydown',e=>{if(e.target&&e.target.matches&&e.target.matches('input,textarea,select'))return;EGGS.konami.push(e.key);EGGS.konami=EGGS.konami.slice(-10);
  if(EGGS.konami.join()===K.join()){EGGS.konami=[];if(BRAIN&&BRAIN.chain)for(let i=0;i<4;i++)setTimeout(()=>BRAIN.chain(6),i*700);eggToast('Up, up, down, down… a cheat code from 1986 that still works. Unlimited curiosity unlocked (you already had it).');unlock('konami')}});
 // when you leave the tab
 const T=document.title;document.addEventListener('visibilitychange',()=>{document.title=document.hidden&&S.activeId&&S.records[S.activeId]&&!S.records[S.activeId].learntAt?'Still curious? – OMNIVORE':T});
 // idle on the home screen: the brain wanders
 const idle=()=>{clearTimeout(EGGS.idleT);EGGS.idleT=setTimeout(()=>{if(route()==='home'&&!document.hidden&&!UI.shownId)eggToast('While you were thinking: '+pickFact())},90000)};
 ['pointermove','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,idle,{passive:true}));idle();
 // 11:11 and 3:14
 setInterval(()=>{const d=new Date(),hm=d.getHours()%12+':'+String(d.getMinutes()).padStart(2,'0');const k=ymd(now())+hm;if((hm==='11:11'||hm==='3:14')&&EGGS.lastTime!==k&&!document.hidden){EGGS.lastTime=k;eggToast(hm==='3:14'?'It’s 3:14. Pi o’clock.':'11:11. Make a wish, or a hypothesis.')}},30000);
 const dm=dayMoment();if(dm&&S.meta.dayEgg!==ymd(now())){S.meta.dayEgg=ymd(now());setTimeout(()=>eggToast(dm),4000)}}
/* seven quick taps on the brain */
function eggBrainTap(){const t=now();EGGS.brainTaps=EGGS.brainTaps.filter(x=>t-x<2500);EGGS.brainTaps.push(t);if(EGGS.brainTaps.length===7){EGGS.brainTaps=[];eggToast('Seven taps. George Miller’s magical number: we hold about seven things in mind, plus or minus two.')}}
/* words that do something in Browse search */
function eggSearch(q){const w=q.trim().toLowerCase();const M={'42':'The Answer to the Ultimate Question, per Douglas Adams. The question is still being worked on.','hello world':'Hello, world first appeared in Brian Kernighan’s 1972 tutorial for the B language.','xyzzy':'Nothing happens. (A magic word from Colossal Cave Adventure, 1976.)','rabbit hole':'You’re already in one. Try the Rabbit holes subject.','random':'Fire a topic from the home screen: that’s the random button, with a brain attached.','pi':'3.14159265358979323846… and counting. Trillions of digits have been calculated.','omnivore':'An omnivore eats everything. So does a curious mind.','why':'Toddlers ask it hundreds of times a day. Keep going.'};
 if(M[w]&&UI.eggQ!==w){UI.eggQ=w;eggToast(M[w])}}

/* ---------- Offline ---------- */
const OFF={saved:0,total:0,busy:false,on:false};
function swInit(){if(!('serviceWorker' in navigator)||!(location.protocol==='https:'||location.hostname==='localhost'))return;OFF.on=true;const hadCtl=!!navigator.serviceWorker.controller;let reloaded=false;
 // A new release took over: reload straight away on the home screen, otherwise offer it without interrupting work.
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl||reloaded)return;reloaded=true;if(route()==='home'&&!UI.shownId&&!UI.sheet)location.reload();else toast('A new version of OMNIVORE is ready. It loads next time you open the app, or reload now.')});
 navigator.serviceWorker.register('/sw.js').catch(()=>{OFF.on=false});
 navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='count'&&d.type!=='progress')return;OFF.saved=d.saved||0;OFF.total=d.total||OFF.total;OFF.busy=d.type==='progress'&&!d.finished;
  if(d.finished&&!S.meta.offlineToldAt){S.meta.offlineToldAt=now();persist();toast(`All ${d.total} topics are saved on this device. OMNIVORE now works without a connection.`)}
  if(route()==='settings'&&subroute()==='data'&&!UI.sheet)render()});
 setTimeout(()=>{const c=navigator.connection;if(c&&(c.saveData||/(^|-)2g/.test(c.effectiveType||'')))return;swSaveAll()},8000);
 addEventListener('offline',()=>toast('You\u2019re offline. Topics, notes and everything on this device keep working; sync and AI wait until you\u2019re back.'));
 addEventListener('online',()=>toast('Back online.'))}
function swSaveAll(){if(!OFF.on)return;navigator.serviceWorker.ready.then(r=>{if(r.active){OFF.busy=true;r.active.postMessage({type:'save-all'})}})}
function swCount(){if(!OFF.on)return;navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage({type:'count'}))}
// Install as an app: Chrome and Edge (Android, desktop) offer a prompt; iPhone and iPad use Share, Add to Home Screen.
const INST={evt:null,done:false};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST.evt=e;if(route()==='settings')render()});
addEventListener('appinstalled',()=>{INST.evt=null;INST.done=true;toast('OMNIVORE is installed. Open it from your home screen.');if(route()==='settings')render()});
function installHTML(){if(standalone()||INST.done)return `<div class="offcard inst"><b>Installed as an app</b><p class="mute small">You are using OMNIVORE from your home screen. Your topics, notes and saved pages work as they do in the browser.</p></div>`;
 const body=INST.evt?`<p class="mute small">Adds OMNIVORE to your home screen and app list, opening full screen without the browser bar.</p><div class="acts"><button class="btn sm pri" data-act="install">Install OMNIVORE</button></div>`
  :isIOS()?`<p class="mute small">In Safari, tap the Share button, then <b>Add to Home Screen</b>. OMNIVORE then opens full screen from its own icon.</p>`
  :`<p class="mute small">In Chrome or Edge, open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. In Safari on a Mac, use File, then <b>Add to Dock</b>.</p>`;
 return `<div class="offcard inst"><b>Install as an app</b>${body}</div>`}
function offlineHTML(){if(OFF.on&&!OFF.asked){OFF.asked=true;setTimeout(swCount,0)}if(!OFF.on)return `<p class="mute small">Offline use needs a browser with service workers over HTTPS.</p>`;const pct=OFF.total?Math.round(100*OFF.saved/OFF.total):0;
 return `<div class="offcard"><div class="off-h"><b>Works offline</b><span>${OFF.total?`${OFF.saved} of ${OFF.total} topic pages saved on this device`:'Checking what is saved\u2026'}</span></div><div class="offbar"><i style="width:${pct}%"></i></div>
 <p class="mute small">Every topic page, your notes and your diary work without a connection. Account sync, AI and link checks wait until you are back online. Saving everything takes about 3 MB.</p>${OFF.total&&OFF.saved<OFF.total?`<button class="btn sm" data-act="offsave" ${OFF.busy?'disabled':''}>${OFF.busy?'Saving\u2026':'Save all now'}</button>`:''}</div>`}
/* ---------- Boot ---------- */
setOnLog(()=>{if(route()==='settings'&&subroute()==='ai'&&!UI.sheet){const a=document.activeElement;if(!(a&&a.matches('input,textarea,select')))render()}});
async function ensureFast(){const c=aiCfg();if(!ST.ai||(c.fast&&c.models))return;try{const list=await listModels(c.provider,S.secrets[c.provider]);c.fast=c.fast||pickFast(c.provider,list)||c.model;c.models=list.map(m=>m.id).slice(0,60);persist()}catch(e){}}
const d3Ready=new Promise(res=>{if(window.d3)return res();addEventListener('load',()=>res(),{once:true})});
async function initBrain(){try{const m=await import('./brain.js');BRAIN=m.createBrain({host:$('#stage'),canvas:$('#brain'),label:$('#blabel'),names:REGION_NAMES});$('#stage').classList.add('gl');
  const HOLD=['Hyperfocus. Everything else goes quiet.','Monotropism, roughly: one channel, full volume.','This is what twenty open tabs feel like from the inside.','Nothing outside this exists for a bit.'];
  BRAIN.onHold=on=>{let c=$('#holdcap');if(!c){c=document.createElement('p');c.id='holdcap';c.className='holdcap';c.setAttribute('aria-live','polite');$('#stage').appendChild(c)}if(on){c.textContent=HOLD[(S.meta.holds=(S.meta.holds||0)+1)%HOLD.length];c.classList.add('on');document.body.classList.add('focusing')}else{c.classList.remove('on');document.body.classList.remove('focusing')}};renderHome()}catch(e){console.warn('Brain unavailable',e)}}
async function boot(){
 try{const t=localStorage.getItem('omni-theme');if(t&&t!=='system')document.documentElement.dataset.theme=t}catch(e){}
 buildShell();render();
 const status=api('GET','/api/auth').then(s=>{ST.storage=!!(s.ok&&s.storage);ST.invite=!!(s.ok&&s.invite)}).catch(()=>{ST.storage=false});
 let dek=null,cache=null;try{dek=await C.devGet('dek');cache=await C.devGet('cache')}catch(e){}
 if(dek){
  try{if(cache&&cache.box){loadState(await C.open(cache.box,dek));ACC.version=cache.version||0;ACC.dirty=!!cache.dirty}
   else{const res=await api('GET','/api/vault');if(res.ok&&res.vault){loadState(await C.open(res.vault,dek));ACC.version=res.version}else throw new Error('no vault')}
   ACC.on=true;ACC.key=dek;ST.mode='account'}
  catch(e){ACC.on=false;await C.devClear().catch(()=>{})}}
 if(!ACC.on){ST.mode='guest';loadGuest()}
 syncAI();UI.gapDays=S.meta.lastSeen?Math.floor((now()-S.meta.lastSeen)/DAY):0;if(!S.meta.lastSeen||now()-S.meta.lastSeen>6*3600e3){S.meta.lastSeen=now();ST.loaded=true;persist()}
 ST.loaded=true;await status;render();ensureFast();swInit();eggsInit();
 if(ACC.on){ACC.lastPull=now();pull(false).then(()=>{if(ACC.dirty)saveNow()})}
 loadCatalog();initBrain();
 const r=S.records[S.activeId];if(r&&r.capped){toast('A timer was left running for hours, so it was stopped at 3 hours. Adjust the minutes when you record the topic.');r.capped=false;persistRec(r)}}
boot();
