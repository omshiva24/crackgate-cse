'''Own subject classifier for GATE CSE PYQs (keyword scoring on the question text; Q1-10 are General Aptitude).'''
import re
RULES = {
 'dl': [r'\bboolean\b', r'k-?map', r'karnaugh', r'\bflip-?flops?\b', r'\bmultiplexer|\bmux\b', r'\bdecoder\b', r'\badder\b', r'\bminterm', r'\bmaxterm', r'\bsop\b|\bpos\b',
        r'\bcounter\b', r'\blatch', r'\bnand\b|\bnor\b|\bxor\b|\bxnor\b', r'\bgates?\b', r'two.s complement|2.s complement|1.s complement', r'\bieee ?754\b|floating.point',
        r'\bhexadecimal|\boctal\b|base[- ]?\d+ |radix', r'\bcombinational\b', r'\bsequential circuit', r'\bclock(ed)? (cycle|pulse)s? .*flip', r'\bliteral', r'\bimplicant'],
 'coa': [r'\bcache\b', r'\bpipelin', r'\bhazard', r'\binstruction', r'\baddressing mode', r'\bregister', r'\bcpi\b', r'\bclock (rate|frequency)', r'\bdma\b', r'\binterrupt',
         r'\bmicro-?(program|instruction|operation)', r'\bcontrol (unit|word|signal)', r'\bbus\b', r'\bmemory (access|hierarchy|module|interleav)', r'\bdisk\b|\bsector|\btrack|rpm\b',
         r'\bspeed-?up\b', r'\bbranch (penalty|prediction)', r'\balu\b', r'\bdatapath', r'\bmain memory\b', r'\bhit (ratio|rate)', r'\bmiss (ratio|rate|penalty)', r'\bword-?addressable|byte-?addressable', r'\bi/o\b'],
 'pds': [r'\bprintf\b', r'\bint main\b|\bmain\s*\(', r'#include', r'\bpointer', r'\bmalloc\b', r'\bstruct\b', r'\barray\b', r'\blinked list', r'\bstack\b', r'\bqueue\b', r'\bbinary (search )?tree',
         r'\bbst\b', r'\bavl\b', r'\bheap\b', r'\bhash(ing| table| function)', r'\bin-?order|\bpre-?order|\bpost-?order', r'\bc (program|code|function)', r'\brecursive function', r'\bstatic\b', r'\bswap\b',
         r'\bleaf|\bleaves\b', r'\bnull\b', r'\bstrlen|char\s*\*'],
 'algo': [r'\btime complexity|\bcomplexity\b', r'\bbig-?o\b|θ|Θ|\btheta\b|\bomega\b', r'\brecurrence', r'\bsort(ing|ed)?\b', r'\bquick ?sort|merge ?sort|insertion sort|heap ?sort|bubble',
          r'\bdynamic programming', r'\bgreedy', r'\bdijkstra', r'\bbellman', r'\bfloyd', r'\bkruskal|\bprim\b', r'\bspanning tree', r'\bshortest path', r'\bbfs\b|\bdfs\b|breadth.first|depth.first',
          r'\btopological', r'\bhuffman', r'\bknapsack', r'\blongest common', r'\bmatrix chain', r'\basymptotic', r'\bdivide.and.conquer', r'\bnp-?(complete|hard)', r'\bworst.case|\bbest.case|\baverage.case',
          r'\bstrongly connected', r'\bmaster theorem'],
 'toc': [r'\bdfa\b|\bnfa\b', r'\bautomat', r'\bregular (language|expression|grammar|set)', r'\bcontext.free', r'\bcfg\b|\bcfl\b', r'\bpushdown|\bpda\b', r'\bturing', r'\bdecidab|undecidab',
         r'\brecursively enumerable|\brecursive language', r'\bpumping lemma', r'\blanguage\b', r'\bgrammar\b', r'\bstates?\b.*\baccept', r'\bminimal (dfa|state)', r'\bmyhill|nerode', r'\bstrings? over',
         r'\bsemi-?decidable', r'\breduction\b.*\bproblem'],
 'cd': [r'\bparser|\bparsing|\bparse tree', r'\bll\(1\)|\blr\(|\bslr|\blalr|\bclr\b', r'\bfirst\(|\bfollow\(|\bfirst and follow', r'\blexical|\blexeme|\btoken', r'\bsyntax.directed|\bsdt\b|\bsdd\b',
        r'\battribute (grammar)?|\bsynthesized|\binherited attribute', r'\bthree.address|\bintermediate code|\bquadruple', r'\bbasic block', r'\bcontrol flow graph', r'\blive (variable|ness)|\bliveness',
        r'\bdata.?flow', r'\bcommon subexpression', r'\bcode optimi', r'\bactivation record|\bruntime environment', r'\bcompiler', r'\bhandle\b', r'\bshift.reduce|reduce.reduce', r'\bambiguous grammar',
        r'\bregister allocation', r'\bdag\b', r'\bstatic single'],
 'os': [r'\bprocess(es)?\b', r'\bthread', r'\bschedul', r'\bround.robin|\bsrtf|\bsjf\b|\bfcfs\b', r'\bsemaphore', r'\bmutex|\bmutual exclusion|\bcritical section', r'\bdeadlock|\bbanker',
        r'\bpage (fault|table|replacement|size|frame)|\bpaging', r'\bvirtual memory|\bvirtual address', r'\btlb\b', r'\blru\b|\bfifo\b|\boptimal page', r'\bfork\(|\bfork\b', r'\bsystem call',
        r'\bfile system|\binode|\bdisk block|\bfat\b', r'\bdisk scheduling|\bscan\b|\bsstf|\bc-?look', r'\bcontext switch', r'\bkernel', r'\bmonitor\b', r'\bwait\(|\bsignal\(', r'\bproducer|consumer',
        r'\bthrashing', r'\bworking set', r'\bsegmentation'],
 'db': [r'\bsql\b|\bselect\b.*\bfrom\b', r'\brelation(al)? (schema|algebra|calculus)', r'\bfunctional dependenc|\bfd\b', r'\bnormal form|\bbcnf|\b3nf|\b2nf', r'\bcandidate key|\bprimary key|\bforeign key|\bsuperkey|\bsuper key',
        r'\ber (diagram|model)|entity', r'\btransaction', r'\bserializab|\bschedule\b.*\bconflict|\bconflict.serializ', r'\btwo.phase locking|\b2pl\b', r'\brecoverab|\bcascadeless', r'\bb\+?.?tree|\bb-tree',
        r'\bindex(ing)?\b', r'\btuple', r'\bjoin\b', r'\bdatabase', r'\battribute closure|\bclosure of', r'\bdecomposition\b.*\b(lossless|dependency)', r'\bnull values?'],
 'cn': [r'\btcp\b', r'\budp\b', r'\bip ?v?4?\b address|\bipv4|\bipv6|\bip address', r'\bsubnet|\bcidr|\bnetmask|\bsupernet', r'\brouting|\brouter', r'\bdistance.vector|\blink.state|\bospf|\brip\b|\bbgp',
        r'\bethernet|\bcsma|\baloha|\btoken ring', r'\bsliding window|\bgo.back|\bselective repeat|\bstop.and.wait', r'\bcrc\b|\bchecksum|\bhamming', r'\bframe(s)?\b.*\b(bits?|bytes?|link)', r'\bbandwidth',
        r'\bpropagation delay|\btransmission delay|\bround.trip', r'\bdns\b|\bhttp|\bsmtp|\bftp\b|\bdhcp|\barp\b|\bicmp|\bnat\b', r'\bsocket', r'\bcongestion', r'\bpacket', r'\bmac (address|layer|protocol)',
        r'\bhost(s)?\b', r'\bosi\b|\btransport layer|\bnetwork layer|\bdata link layer|\bapplication layer', r'\bfragment', r'\bswitch(ing|es)?\b', r'\bport number', r'\bmss\b|\bmtu\b|\bttl\b', r'\bencryption|\bdigital signature|\brsa\b|\bfirewall'],
 'dm': [r'\bpropositional|\bpredicate|\bfirst.order|\b∀|\b∃|\btautolog|\bcontradiction|\bsatisfiab', r'\bset\b.*\b(relation|function)|\brelation\b.*\b(reflexive|symmetric|transitive|equivalence)', r'\bpartial order|\bposet|\blattice|\bhasse',
        r'\bgroup\b|\bsemigroup|\bmonoid|\babelian|\bcyclic group|\bidentity element', r'\bbijection|\binjective|\bsurjective|\bonto\b|\bone.to.one', r'\bcombinat|\bpermutation|\bways\b|\bpigeonhole|\binclusion.exclusion',
        r'\brecurrence relation|\bgenerating function', r'\bgraph\b.*\b(vertices|edges|vertex|chromatic|planar|euler|hamilton|bipartite|clique|matching|independent set|connected component|isomorph)',
        r'\bchromatic|\bplanar|\beuler|\bhamilton|\bbipartite|\bclique|\bmatching|\bcomplete graph|\bk_?\{?n\}?\b|\bdegree sequence|\bvertex cover|\bindependent set', r'\bcountabl|\buncountabl', r'\bmod(ulo)? \d+|\bcongruen',
        r'\bbinary relation', r'\bequivalence class', r'\bfunctions? from'],
 'em': [r'\bmatri(x|ces)\b', r'\beigen', r'\bdeterminant|\bdet\(', r'\brank\b', r'\blinear (equations|system|independen|transformation)|\bvector(s)?\b', r'\blimit\b|\blim\b', r'\bderivative|\bdifferentiab|\bf.\(x\)|f′',
        r'\bintegra(l|tion)|∫', r'\bmaxim(a|um) of|\bminim(a|um) of|\bmaxima|\bminima', r'\bprobabilit', r'\brandom variable', r'\bexpect(ed|ation) value|\bexpectation\b|\bvariance|\bstandard deviation|\bmean\b|\bmedian\b',
        r'\bdistribution|\bpoisson|\bbinomial|\bgaussian|\bnormal distribution|\buniform(ly)? (random|distributed)|\bexponential', r'\bconditional probability|\bbayes', r'\bdice|\bcoin|\bballs?\b.*\burn', r'\blu decomposition', r'\bcontinuous\b|\bcontinuity', r'\bseries\b.*\bconverg'],
}
W = {'dm': {'em': 0}, }
CR = {k: [re.compile(p, re.I) for p in v] for k, v in RULES.items()}
def classify(text, qno, extra=''):
    if qno <= 10: return 'ga', {}
    t = f'{extra} {text}'
    sc = {k: sum(1 for r in rs if r.search(t)) for k, rs in CR.items()}
    best = max(sc, key=sc.get)
    return (best if sc[best] > 0 else None), sc
