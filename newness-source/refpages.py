# App-wide passages, the quick-reference pages, and the "promise" timeline.
# Every label in REFS opens its passage when tapped. All wording is checked against the BSB at build time.

REFS = {
 # When I've sinned
 '1 John 1:8':'1JN:1:8-8','1 John 1:9':'1JN:1:9-9','1 John 2:1–2':'1JN:2:1-2','Romans 6:2':'ROM:6:2-2','James 5:16':'JAS:5:16-16',
 # The promise and God's dwelling
 'Genesis 3:15':'GEN:3:15-15','Matthew 1:17':'MAT:1:17-17','Genesis 12:3; 22:18':'GEN:12:3-3,GEN:22:18-18','Genesis 26:4':'GEN:26:4-4',
 'Genesis 28:14; 32:28':'GEN:28:14-14,GEN:32:28-28','Genesis 49:10':'GEN:49:10-10','Ruth 4:13–17':'RUT:4:13-17','2 Samuel 7:12–13':'2SA:7:12-13',
 '1 Kings 6:1':'1KI:6:1-1','2 Kings 25:21':'2KI:25:21-21','Ezra 3:8; Matthew 1:12':'EZR:3:8-8,MAT:1:12-12','Matthew 1:16':'MAT:1:16-16',
 'Galatians 3:16; 4:4':'GAL:3:16-16,GAL:4:4-4','Genesis 3:22–24':'GEN:3:22-24','Exodus 40:34':'EXO:40:34-34','1 Kings 8:10–11':'1KI:8:10-11',
 '2 Chronicles 36:19':'2CH:36:19-19','Ezra 6:15':'EZR:6:15-15','John 2:20':'JHN:2:20-20','John 2:19–21':'JHN:2:19-21','Matthew 24:1–2':'MAT:24:1-2',
 'Ephesians 2:21–22':'EPH:2:21-22','2 Corinthians 6:16':'2CO:6:16-16','Leviticus 26:11–12':'LEV:26:11-12','John 14:2–3':'JHN:14:2-3',
 # One family, many names
 'Genesis 22:18':'GEN:22:18-18','Genesis 28:14':'GEN:28:14-14','Genesis 32:28':'GEN:32:28-28','Genesis 29:16':'GEN:29:16-16',
 'Genesis 35:23–26':'GEN:35:23-26','Genesis 14:13':'GEN:14:13-13','1 Kings 12:19–20':'1KI:12:19-20','Ezra 4:12':'EZR:4:12-12',
 'Acts 22:3':'ACT:22:3-3','Romans 11:1':'ROM:11:1-1','2 Corinthians 11:22':'2CO:11:22-22','Philippians 3:5':'PHP:3:5-5','Galatians 3:29':'GAL:3:29-29',
}

# The two lines. Each era: people and dwelling nodes [name, ref label, one line]. 'join' rows span both lines.
PROMISE = [
 {'era':'In the beginning','people':[['Eve','Genesis 3:15','Her seed will crush the serpent']],
  'dwell':[['Eden','Genesis 3:22–24','Lost through sin']]},
 {'era':'Abraham to David','eref':'Matthew 1:17','people':[
   ['Abraham','Genesis 12:3; 22:18','All nations blessed'],['Isaac','Genesis 26:4','The promise renewed'],
   ['Jacob (Israel)','Genesis 28:14; 32:28','Twelve sons, twelve tribes'],['Judah','Genesis 49:10','The royal tribe'],
   ['Ruth and Boaz','Ruth 4:13–17','A Moabite in the line'],['David','2 Samuel 7:12–13','A throne forever']],
  'dwell':[['The tabernacle','Exodus 40:34','Built under Moses in the wilderness']]},
 {'era':'David to the exile','people':[['Solomon','1 Kings 6:1','Builds the temple'],['Carried to Babylon','2 Kings 25:21','The line seems broken']],
  'dwell':[['Solomon’s temple','1 Kings 8:10–11','The glory fills the house'],['Destroyed','2 Chronicles 36:19','Babylon burns it']]},
 {'era':'The exile to Christ','people':[['Zerubbabel','Ezra 3:8; Matthew 1:12','Leads the return'],['Joseph and Mary','Matthew 1:16','The time has fully come']],
  'dwell':[['Rebuilt','Ezra 6:15','After the return'],['Herod’s rebuilding','John 2:20','Forty-six years']]},
 {'era':'The promise kept','people':[['Jesus','Galatians 3:16; 4:4','The promised seed']],
  'dwell':[['Jesus’ body','John 2:19–21','The true temple'],['AD 70','Matthew 24:1–2','Foretold by Jesus; the date is history']]},
 {'join':['The church','Ephesians 2:21–22','Both lines meet: God dwells among His people now'],'here':True},
 {'ahead':['Ahead: with the Lord','John 14:2–3','Jesus will come back and welcome us into His presence']},
]

PAGES = [
 {'id':'sinned','title':'When I’ve sinned','blurb':'Five steps from 1 John for the day you stumble.','unlock':'1.2','html':
  '<ol class="steps"><li><b>Don’t hide it.</b> Pretending only fools ourselves ([[1 John 1:8]]).</li>'
  '<li><b>Confess it to God.</b> He is faithful and just to forgive ([[1 John 1:9]]).</li>'
  '<li><b>Trust His cleansing.</b> Jesus is our advocate and atoning sacrifice ([[1 John 2:1–2]]).</li>'
  '<li><b>Turn from it.</b> We died to sin ([[Romans 6:2]]).</li>'
  '<li><b>Get help if it is heavy.</b> Talk with an elder or a trusted Christian ([[James 5:16]]).</li></ol>'},
 {'id':'promise','title':'The promise and God’s dwelling','blurb':'Two lines through the whole Bible that meet in Christ and His church.','kind':'promise'},
 {'id':'family','title':'One family, many names','blurb':'Abraham, Isaac and Jacob; twelve sons; Hebrew, Israelite and Jew.','html':
  '<p>God promised Abraham that all nations would be blessed through his offspring ([[Genesis 22:18]]). He renewed the promise to Abraham’s son Isaac ([[Genesis 26:4]]) and to Isaac’s son Jacob ([[Genesis 28:14]]).</p>'
  '<div class="tree"><span>Abraham</span><i>›</i><span>Isaac</span><i>›</i><span>Jacob, renamed Israel</span><i>›</i><span>twelve sons</span></div>'
  '<h2>Jacob’s family</h2>'
  '<p>God renamed Jacob <b>Israel</b> ([[Genesis 32:28]]). His wives Leah and Rachel were sisters ([[Genesis 29:16]]). Bilhah was Rachel’s maidservant and Zilpah was Leah’s. Jacob’s twelve sons ([[Genesis 35:23–26]]):</p>'
  '<table class="kin"><tr><th>Leah</th><td>Reuben, Simeon, Levi, <b>Judah</b>, Issachar, Zebulun</td></tr>'
  '<tr><th>Rachel</th><td>Joseph, Benjamin</td></tr><tr><th>Bilhah</th><td>Dan, Naphtali</td></tr><tr><th>Zilpah</th><td>Gad, Asher</td></tr></table>'
  '<p>Their descendants became the twelve tribes of Israel. King David, and later Jesus, came from the tribe of Judah.</p>'
  '<h2>One people, three names</h2>'
  '<p><b>Hebrew.</b> First used of Abram ([[Genesis 14:13]]). The Bible does not explain the name. A common scholarly view is that it means “one from across,” since Abram came from beyond the Euphrates; others connect it with his ancestor Eber. That is scholarship, not Scripture.</p>'
  '<p><b>Israelite.</b> A descendant of Jacob, whom God renamed Israel ([[Genesis 32:28]]). So Abraham was a Hebrew, but never an Israelite.</p>'
  '<p><b>Jew.</b> From Judah. When the kingdom divided, only Judah followed the house of David ([[1 Kings 12:19–20]]). After the exile, the people were called Jews ([[Ezra 4:12]]), and in time the name meant the whole people.</p>'
  '<p class="mini">Names to watch: after the kingdom divides, “Israel” often means the ten northern tribes and “Judah” the southern kingdom.</p>'
  '<h2>Paul used all three</h2>'
  '<p>“I am a Jew” ([[Acts 22:3]]). “I am an Israelite myself… from the tribe of Benjamin” ([[Romans 11:1]]). “Are they Hebrews? So am I” ([[2 Corinthians 11:22]]; [[Philippians 3:5]]). Paul came from Benjamin, not Judah, yet called himself a Jew: one people, three names.</p>'
  '<div class="panel gold"><p>And you? “If you belong to Christ, then you are Abraham’s seed and heirs according to the promise” ([[Galatians 3:29]]).</p></div>'},
 {'id':'firstweek','title':'Your first week','blurb':'What to do in the days after your baptism.','coming':True},
 {'id':'words','title':'Church words','blurb':'Plain meanings for words you will hear on Sunday.','coming':True},
 {'id':'sunday','title':'What to expect on Sunday','blurb':'The assembly, step by step.','coming':True},
 {'id':'after','title':'After the course','blurb':'Where to keep growing.','coming':True},
]

# Wording that must appear in the BSB (quoted inside the pages above): checked at build time
QUOTES = [('Acts 22:3','I am a Jew'),('Romans 11:1','I am an Israelite myself'),('Romans 11:1','from the tribe of Benjamin'),
 ('2 Corinthians 11:22','Are they Hebrews? So am I'),
 ('Galatians 3:29','If you belong to Christ, then you are Abraham’s seed and heirs according to the promise'),
 ('1 Kings 12:19–20','Only the tribe of Judah followed the house of David')]
