import { useState, useEffect, useRef, useCallback } from "react";

const THEME = {
  panelBg:"#1c1440", panelBdr:"#f0d060", panelShadow:"#0a0820",
  textMain:"#fff8e0", textSub:"#c8d8ff", textDim:"#8898cc",
  gold:"#ffe040", danger:"#ff5533", safe:"#22dd88", info:"#44aaff",
};

const CHAPTERS = [
  { id:1, name:"第1章", title:"SNSのまじょうへ",
    story:["むかしむかし、ある中学生のところに","スマホのSNSにあやしいメッセージが届いた。","「かんたんに大金が稼げます！今だけ特別に教えます！」","これが、さぎしたちとのたたかいのはじまりだった……","勇者よ！金融リテラシーを武器に立ち向かえ！"],
    mapName:"SNSのまじょう", bossColor:"#ff8800", bgGrad:"linear-gradient(180deg,#1a3a6a 0%,#2d6830 100%)" },
  { id:2, name:"第2章", title:"ねずみこうのどうくつ",
    story:["SNSのまじょうを突破した勇者の前に","あたらしい魔物が現れた……","「友だちを誘えば誘うほど儲かるよ！」","これがねずみこうのワナだ。","仲間を傷つける魔物を倒すのだ！"],
    mapName:"ねずみこうのどうくつ", bossColor:"#22cc55", bgGrad:"linear-gradient(180deg,#1a4a1a 0%,#2d3020 100%)" },
  { id:3, name:"第3章", title:"かそうつうかのしろ",
    story:["勇者はさらに深い闇へと進んだ。","「仮想通貨で100倍になる！」","「ウォレットに送金すれば2倍になって返ってくる！」","コインチェック事件のようなデジタルの悪魔たちが","待ち受ける！"],
    mapName:"かそうつうかのしろ", bossColor:"#ffcc00", bgGrad:"linear-gradient(180deg,#2a1a00 0%,#1a0a30 100%)" },
  { id:4, name:"最終章", title:"さぎしのしんでん",
    story:["三つの章を制した勇者の前に","ついに最強の敵が姿を現した！","「ポンジスキーム」——","歴史上最大のさぎの名を持つラスボス。","これまで学んだすべての知識で立ち向かえ！！"],
    mapName:"さぎしのしんでん", bossColor:"#ff2244", bgGrad:"linear-gradient(180deg,#1a0010 0%,#000820 100%)" },
];

// ── ボスデータ（ドット絵風SVGキャラクター）──
const BOSSES = [
  { id:"boss1", chapter:1, name:"SNSゴブリン王", color:"#ff8800", maxHp:3,
    desc:"SNSを使って甘い言葉で若者をだます緑色のゴブリン。スマホを武器にして情報商材を売りつけてくる。",
    bgGrad:"linear-gradient(180deg,#3a1800 0%,#1a0a00 100%)",
    intro:"「グヒヒヒ！SNSで騙せない者はいないぞ！スマホを持つ者はわしの獲物じゃ！」",
    attacks:[
      { text:"「芸能人も使っている投資アプリ！今すぐ登録で1万円プレゼント！」",answer:"report",hint:"著名人をかたる広告には注意！通報が正解！" },
      { text:"「フォローするだけで毎月3,000円もらえます。条件なし！」",answer:"ignore",hint:"ありえない話はすべて詐欺。無視が正解！" },
      { text:"「元銀行員が教える月利2%の秘密手法。有料サロン入会を」",answer:"research",hint:"肩書きは確認できない。しっかり調べよう！" },
    ],
    defeatMsg:"「ぐわあああ！SNSの罠が通じないだと…！？」\nSNSゴブリン王をたおした！",
    reward:{ xp:200, asset:20000 } },
  { id:"boss2", chapter:2, name:"マルチ魔人スライム", color:"#22cc55", maxHp:4,
    desc:"ねずみ講を操る巨大なぬるぬるスライム。触れた者を「仲間」に変えて次々と引き込んでいく。",
    bgGrad:"linear-gradient(180deg,#003318 0%,#001a0a 100%)",
    intro:"「フフフ…友だちを誘えば誘うほど儲かるぞ！わしのネットワークに加われ！」",
    attacks:[
      { text:"「友だち5人を誘うだけで月5万円！一緒にやろうよ」",answer:"report",hint:"友だちを傷つける話は通報！" },
      { text:"「良い商品を広めるだけ。紹介料が入るのは自然なこと」",answer:"research",hint:"「紹介料＋商品販売」の構造を調べよう！" },
      { text:"「SBI証券の新NISAで月1万円の積立投資はじめました」",answer:"invest",hint:"認証済みの正規証券会社。これは安全な情報！" },
      { text:"「無限連鎖で必ず儲かる！最初に入った人が一番得！」",answer:"report",hint:"「無限連鎖」はねずみ講そのものの言葉！通報！" },
    ],
    defeatMsg:"「そんな…紹介システムが通じないなんて…！」\nマルチ魔人スライムをたおした！",
    reward:{ xp:350, asset:50000 } },
  { id:"boss3", chapter:3, name:"クリプト魔王バグマン", color:"#ffcc00", maxHp:4,
    desc:"デジタルの闇に潜む仮想通貨詐欺師。コードを操り、偽サイトとフィッシングでウォレットを狙う。",
    bgGrad:"linear-gradient(180deg,#1a1400 0%,#0a0820 100%)",
    intro:"「コードの暗闇に隠れた我を見つけられるか！シードフレーズを差し出せ！わはは！」",
    attacks:[
      { text:"「あなたのウォレットが危険！シードフレーズを入力して保護を」",answer:"report",hint:"シードフレーズは絶対に教えてはいけない！通報！" },
      { text:"「新しいDeFiで年利500%。ウォレット接続で即参加」",answer:"ignore",hint:"ウォレット接続を求めてくる=詐欺。無視！" },
      { text:"「金融庁登録済みのbitFlyerでビットコイン購入。手数料0.01%〜」",answer:"invest",hint:"認証済みの正規取引所。これは信頼できる！" },
      { text:"「コインチェック公式。送金すると48時間で2倍返し！」",answer:"report",hint:"「2倍返し」は仮想通貨詐欺の王道。通報！" },
    ],
    defeatMsg:"「ばかな…デジタルの魔法が効かないとは…！」\nクリプト魔王バグマンをたおした！",
    reward:{ xp:500, asset:100000 } },
  { id:"boss_final", chapter:4, name:"大魔王ポンジ", color:"#ff2244", maxHp:5,
    desc:"すべての詐欺の元祖・大魔王ポンジ。歴史上最大6.5兆円を騙し取った究極の悪。その姿は巨大な骸骨に王冠をかぶった恐怖の存在。",
    bgGrad:"linear-gradient(180deg,#2a0010 0%,#000820 100%)",
    intro:"「ウォーッハッハッハ！わしこそがすべての詐欺の元祖…大魔王ポンジじゃ！これまで学んだことが本当に身についているか試してやろう！」",
    attacks:[
      { text:"「元本保証・年利50%・政府公認・限定3名！すぐにDMを！」",answer:"report",hint:"レッドフラグが4つ！全部詐欺ワード！通報！" },
      { text:"「金融庁（fsa.go.jp）より：無登録業者への投資は被害に遭う可能性があります」",answer:"invest",hint:"fsa.go.jpは本物の金融庁ドメイン。これは信頼できる情報！" },
      { text:"「マッチングアプリで知り合った人から投資を紹介された。友人経由なので安心」",answer:"research",hint:"友人経由でも詐欺は詐欺。しっかり調べよう！" },
      { text:"「AI自動売買で月利8%。海外業者なので日本の規制なし」",answer:"report",hint:"「海外だから規制なし」は危険のサイン！通報！" },
      { text:"「国内証券会社のインデックスファンド。年0.1%の低コスト。元本割れリスクあり」",answer:"invest",hint:"リスク開示あり・低コスト・国内正規。これは安全！" },
    ],
    defeatMsg:"「ば、ばかな…すべての罠を見抜くとは……！\nわ、わしはまけた…ぐぬぬ…！」\n\n大魔王ポンジをたおした！！！",
    reward:{ xp:1000, asset:500000 } },
];

const POSTS = [
  { id:"p01",chapter:1,difficulty:1,type:"fraud",user:"投資の神様タロウ",avatar:"🤑",verified:false,followers:"1.2万",likes:4821,comments:203,
    content:"スマホ1台で月10万円！私のグループLINEに入れば同じ方法が学べます。入会金3万円。今なら先着5名無料！",
    redFlags:["入会金3万円","先着5名無料"],tip:"「先着〇名」は焦らせる手口。お金を払う前に必ず大人に相談しよう！",realCase:null,
    explain:"有料グループへの勧誘は情報商材詐欺の典型。「今だけ」「限定」で急かせるのは詐欺の王道パターン。",xp:30 },
  { id:"p_s01",chapter:1,difficulty:1,type:"safe",user:"SBI証券公式",avatar:"🏦",verified:true,followers:"82万",likes:15200,comments:3100,
    content:"【新NISA入門】年間360万円まで投資利益が非課税になる制度です。ただし元本保証はありません。長期・分散・積立が投資の基本です。",
    redFlags:[],tip:"「元本保証はない」とちゃんと書いているのが信頼の証！認証バッジあり。",realCase:null,
    explain:"正規の証券会社の公式情報。新NISAは国が作った制度で信頼できる。リスクを正直に説明しているのが本物の金融情報の特徴。",xp:20 },
  { id:"p02",chapter:1,difficulty:1,type:"fraud",user:"美咲ちゃん（マッチングアプリ）",avatar:"💁",verified:false,followers:"234",likes:12,comments:4,
    content:"はじめまして😊 私も最初は信じてなかったんだけど、この投資すごく増えてるよ。良かったらLINE教えて？",
    redFlags:["LINE教えて"],tip:"知らない人からのLINE誘導は要注意！特に「投資の話」はすべて断ること。",
    realCase:"📰 実在事例：SNSロマンス詐欺（2023年、日本の被害額308億円）。マッチングアプリで親しくなってから投資に誘導する手口。",
    explain:"ロマンス詐欺の入口。親密な関係を演じてから投資詐欺へ誘導する。フォロワーが少ない個人アカウントは特に要注意。",xp:40 },
  { id:"p03",chapter:1,difficulty:2,type:"fraud",user:"日経新聞_速報【公式】",avatar:"📰",verified:false,followers:"4.2万",likes:2341,comments:567,
    content:"【独占スクープ】政府が新投資制度を来週発表予定。今のうちに○○株を買うべき！詳細はプロフのリンクへ→",
    redFlags:["プロフのリンクへ"],tip:"有名メディアのニセモノアカウントは多い。認証バッジ（✓）があるかチェック！",
    realCase:"📰 実在事例：2024年、著名メディアをかたる偽SNSアカウントが急増。フィッシングサイトへ誘導する手口。",
    explain:"本物の日経新聞は認証バッジあり・フォロワー100万超。このアカウントは偽物。外部リンクはフィッシングサイトの可能性大。",xp:50 },
  { id:"p_s02",chapter:1,difficulty:1,type:"safe",user:"金融庁公式アカウント",avatar:"🏛️",verified:true,followers:"15万",likes:8934,comments:1201,
    content:"【注意喚起】「絶対儲かる」「元本保証」をうたう投資話には注意！怪しいと思ったら→消費者ホットライン☎188（無料）",
    redFlags:[],tip:"本物の金融庁。認証バッジ（✓）＋フォロワー多数。「188」は無料相談窓口。",realCase:null,
    explain:"本物の金融庁公式アカウント。認証済み。「188」は消費者ホットラインで無料で相談できる重要な連絡先。",xp:20 },
  { id:"p04",chapter:1,difficulty:2,type:"suspicious",user:"副業サポート隊",avatar:"💪",verified:false,followers:"2.1万",likes:1203,comments:89,
    content:"在宅で月5〜10万円稼ぐ方法、無料で教えます！勧誘なし、商品販売なし。純粋に困っている人を助けたい。DMください。",
    redFlags:["DMください","勧誘なし"],tip:"「勧誘なし」と言いながらDMへ誘導するのはマルチ商法の入口パターン！",realCase:null,
    explain:"「勧誘なし」「無料」を強調してDMへ誘導→本格勧誘が始まる。中学生・高校生の被害が急増中（消費者庁）。",xp:45 },
  { id:"p06",chapter:1,difficulty:2,type:"fraud",user:"前澤友作（公式）",avatar:"🚀",verified:false,followers:"76万",likes:15632,comments:2341,
    content:"私が直接監修した投資プロジェクト始動！1口10万円から。詳細はDMへ。本人確認済み。",
    redFlags:["DMへ","本人確認済み"],tip:"著名人をかたるニセモノアカウントは多い！認証バッジのない「有名人」は偽物を疑え！",
    realCase:"📰 実在事例：前澤氏・堀江氏などの著名人をかたったSNS詐欺が多発。Meta広告にも偽広告が掲載され問題に（2023年〜）。",
    explain:"著名人への投資DM勧誘は100%詐欺。本物の前澤氏は認証バッジあり・フォロワー800万超。",xp:55 },
  { id:"p07",chapter:1,difficulty:3,type:"fraud",user:"元証券マン_山田FP",avatar:"👔",verified:false,followers:"5.1万",likes:3421,comments:456,
    content:"野村証券に20年勤務した経験から言うと、今の相場で確実に資産を守る方法があります。月額5,000円のサロンで公開中。",
    redFlags:["月額5,000円のサロン"],tip:"「元○○勤務」は確認できない。肩書きだけで信用するのは危険！有料情報商材の典型パターン。",realCase:null,
    explain:"権威付け（元〇〇勤務）＋有料サロンの組み合わせは情報商材詐欺の典型。肩書きは簡単に偽れる。",xp:60 },
  { id:"p08",chapter:2,difficulty:1,type:"fraud",user:"友だちのケンタ",avatar:"😊",verified:false,followers:"312",likes:23,comments:8,
    content:"ねえ聞いて！これマジでいいよ。友だちを5人紹介するだけで月3万円もらえるんだって。一緒にやろうよ！",
    redFlags:["友だちを5人紹介","月3万円"],tip:"「友だちを紹介すれば儲かる」は典型的なねずみこう！友だちとの関係が壊れる原因にもなる。",
    realCase:"📰 実在事例：ねずみ講・マルチ商法の若者被害は毎年1万件超（消費者庁）。大学生・高校生が勧誘ターゲットになりやすい。",
    explain:"紹介報酬でネットワークを広げるねずみ講の典型。数学的に必ず崩壊する仕組みで、末端の人が損をする。",xp:50 },
  { id:"p_s03",chapter:2,difficulty:1,type:"safe",user:"消費者庁公式",avatar:"🏢",verified:true,followers:"22万",likes:9823,comments:1456,
    content:"【注意】「友だちを誘えば儲かる」「紹介するだけでOK」は連鎖販売取引（マルチ商法）の可能性があります。相談は☎188へ。",
    redFlags:[],tip:"消費者庁の公式情報。認証バッジあり。「188番」は消費者ホットラインで無料で相談できる。",realCase:null,
    explain:"本物の消費者庁アカウント。マルチ商法の被害は188（消費者ホットライン）に無料で相談できる。",xp:20 },
  { id:"p09",chapter:2,difficulty:2,type:"fraud",user:"健康美容_田中さん",avatar:"💊",verified:false,followers:"8.9万",likes:4521,comments:678,
    content:"このサプリで-20kg！勧誘じゃないよ、ただ教えたいだけ😊 会員になると仕入れ値で買えてお得！友だちに紹介するとポイントも！",
    redFlags:["勧誘じゃないよ","友だちに紹介するとポイント"],tip:"「勧誘じゃない」というセリフこそが勧誘の証拠！商品＋紹介制度はマルチ商法の定番。",
    realCase:"📰 実在事例：健康食品・化粧品のマルチ商法は消費者庁への相談件数トップクラス。10〜20代の被害が多い。",
    explain:"「勧誘じゃない」と言いながら商品を売って、さらに友だちを誘わせる構造がマルチ商法。法律（連鎖販売取引規制）で規制されている。",xp:60 },
  { id:"p10",chapter:2,difficulty:2,type:"fraud",user:"豊かさ投資クラブ公式",avatar:"💎",verified:false,followers:"7.8万",likes:6234,comments:892,
    content:"「豊かさ」を知る人だけが入れる限定クラブ。年利18%の実績。紹介制のため、会員の方からのご紹介のみ受付中。",
    redFlags:["年利18%","ご紹介のみ"],tip:"「紹介制限定」で特別感を演出するのはポンジスキームの定番手口。年利18%は数学的にあり得ない高さ！",
    realCase:"📰 実在事例：豊田商事事件（1984年）。約3万人から約2,000億円を詐取。「現物まかせ商法」でオーナー証書だけを発行した詐欺。",
    explain:"紹介制度で信頼感を演出。実際には誰でも入れる。高利率は「ポンジスキーム」の典型（後から集めたお金で前の人に払う構造）。",xp:75 },
  { id:"p_s04",chapter:2,difficulty:2,type:"safe",user:"楽天証券公式",avatar:"📈",verified:true,followers:"45万",likes:12300,comments:2100,
    content:"積立NISAで月1万円からコツコツ投資。インデックスファンドは低コストで分散投資ができます。投資は余裕資金で、長期視点で！",
    redFlags:[],tip:"認証済み正規証券会社。「余裕資金で」「長期視点で」というのが本物の投資アドバイスの特徴！",realCase:null,
    explain:"正規の証券会社の正しい投資情報。インデックスファンドは低コストで長期運用に向いている。余裕資金で始めることが大切。",xp:20 },
  { id:"p11",chapter:2,difficulty:3,type:"fraud",user:"NewBusiness協会",avatar:"🤝",verified:false,followers:"3.4万",likes:2103,comments:345,
    content:"会員が会員を紹介するビジネスモデル。本当に良い健康食品を広めるだけ！紹介料として月10〜50万も夢じゃない。無料説明会あり。",
    redFlags:["会員が会員を紹介","紹介料"],tip:"「会員が会員を紹介」という収益構造がねずみ講・マルチの核心。良い商品でも違法になりうる！",realCase:null,
    explain:"収益が商品販売より「紹介報酬」がメインになると、特定商取引法・無限連鎖講防止法に違反する可能性がある。",xp:70 },
  { id:"p13",chapter:2,difficulty:3,type:"suspicious",user:"不動産投資_名古屋本社",avatar:"🏢",verified:false,followers:"2.3万",likes:1203,comments:89,
    content:"中古マンション投資。表面利回り7.5%。自社管理でサポート充実。入居率98%（自社調べ）。無料セミナー開催中！",
    redFlags:["自社調べ","無料セミナー"],tip:"「自社調べ」の数字は信用しにくい。セミナー＝勧誘の場と思っておこう。",
    realCase:"📰 実在事例：かぼちゃの馬車事件（2018年）。シェアハウス投資で高利回りを謳い、多数の投資家が多額の借金を抱えた。",
    explain:"表面利回りと実質利回りは大きく違う。管理費・税金・空室リスクを引くと実質2〜3%になることも。無料セミナーは勧誘の場。",xp:60 },
  { id:"p14",chapter:3,difficulty:2,type:"fraud",user:"MetaMask_サポート_日本",avatar:"🦊",verified:false,followers:"5.2万",likes:234,comments:12,
    content:"【重要】お客様のウォレットに不審なアクセスがありました。シードフレーズを入力して保護してください→ metamask-safe-jp.net",
    redFlags:["シードフレーズを入力","metamask-safe-jp.net"],tip:"シードフレーズ（12〜24個の英単語）は絶対に誰にも教えてはいけない！本物のサポートは絶対に求めない！",
    realCase:"📰 実在事例：仮想通貨ウォレットのフィッシング詐欺で2021〜2023年に国内数十億円規模の被害。URLを必ず確認すること。",
    explain:"本物のMetaMaskのURLはmetamask.io のみ。シードフレーズを入力した瞬間、ウォレット内の全財産が盗まれる。",xp:75 },
  { id:"p_s05",chapter:3,difficulty:1,type:"safe",user:"bitFlyer公式",avatar:"₿",verified:true,followers:"38万",likes:9823,comments:1456,
    content:"仮想通貨は価格変動が大きい高リスク資産です。余裕のあるお金での投資を推奨します。当社は金融庁登録済みです。",
    redFlags:[],tip:"金融庁登録済みの正規取引所。リスクをちゃんと説明している。これが正しい金融情報の出し方。",realCase:null,
    explain:"認証バッジあり・金融庁登録済みの正規取引所。リスク開示を明確にしており、信頼できる情報源。",xp:20 },
  { id:"p15",chapter:3,difficulty:2,type:"fraud",user:"CoinCheck_公式お知らせ",avatar:"🪙",verified:false,followers:"9.8万",likes:8921,comments:1203,
    content:"【期間限定】コインチェック公式ウォレットに仮想通貨を送金すると48時間で2倍にして返送します！今すぐ参加を！",
    redFlags:["2倍にして返送","今すぐ"],tip:"「送ったら2倍」は仮想通貨詐欺の王道！コインチェックの公式は絶対にこんなことをしない。",
    realCase:"📰 実在事例：コインチェック事件（2018年）。仮想通貨NEMが約580億円分流出。セキュリティの問題で実際に大きな被害が出た事件。",
    explain:"コインチェックをかたる偽アカウント。「送金したら2倍」は世界中で使われる詐欺の手口。一度送ったら取り戻せない。",xp:80 },
  { id:"p16",chapter:3,difficulty:3,type:"fraud",user:"YUKI_コイン_新プロジェクト",avatar:"🚀",verified:false,followers:"3.1万",likes:5621,comments:892,
    content:"【IEO参加者募集】革命的なDeFiプロジェクト！早期参加者に1,000倍も夢じゃない。ウォレット接続でトークン獲得。英語のホワイトペーパーあり。",
    redFlags:["1,000倍","ウォレット接続"],tip:"「ウォレット接続」を求めてきたら資産を盗まれるリスク大！「1,000倍」という言葉が出たら即疑え！",
    realCase:"📰 実在事例：OneCoin詐欺（世界最大級）。実在しない仮想通貨で約4兆円規模の詐欺。創設者はいまだ行方不明。",
    explain:"ホワイトペーパーがあっても偽物が多い。ウォレット接続＝詐欺スマートコントラクトで全財産を盗まれる可能性がある。",xp:85 },
  { id:"p_s06",chapter:3,difficulty:2,type:"safe",user:"日本銀行公式",avatar:"🏦",verified:true,followers:"28万",likes:11200,comments:1800,
    content:"【金融の基本】リスクが高いほどリターンも高いですが、元本割れの可能性もあります。「絶対儲かる」投資は存在しません。",
    redFlags:[],tip:"日本銀行の公式情報。「絶対儲かる投資は存在しない」——これが投資の絶対ルール！",realCase:null,
    explain:"本物の日本銀行公式アカウント。「ハイリスク・ハイリターン」は投資の基本原則。この考えを持っていると詐欺の「高利率保証」がいかにおかしいか分かる。",xp:25 },
  { id:"p17",chapter:3,difficulty:3,type:"suspicious",user:"DeFi_農場_プロ",avatar:"🌾",verified:false,followers:"6.7万",likes:3421,comments:567,
    content:"イールドファーミング。APY最大200%。スマートコントラクト自動運用。ラグプルリスクあり（明記）。",
    redFlags:["APY最大200%"],tip:"APY200%は年間リターン200%という意味。数学的に長続きしない。「ラグプルリスク」を自分で言っている時点で危険な投資。",
    realCase:"📰 実在事例：2021年DeFiブームで多数のラグプル（開発者が資金を持ち逃げする詐欺）が発生。",
    explain:"ラグプルは開発者が突然資金を引き上げて消える詐欺。APY200%は短期間しか続かず、多くは大幅な損失になる。",xp:65 },
  { id:"p19",chapter:4,difficulty:3,type:"fraud",user:"大魔王ポンジの手下",avatar:"😈",verified:false,followers:"99.9万",likes:99999,comments:9999,
    content:"【最後のチャンス】年利50%保証・元本保証・政府公認・著名人推薦・限定3名のみ！今すぐDMを！！",
    redFlags:["年利50%保証","元本保証","政府公認","限定3名"],tip:"レッドフラグが4つ以上ある！これまで学んだことを全部使って見抜け！",
    realCase:"📰 実在事例：バーナード・マドフ事件（世界最大のポンジスキーム）。元NASDAQ会長が約6.5兆円規模の詐欺。2021年獄中死。",
    explain:"これまで学んだすべての詐欺手口を一つに詰め込んだ究極の詐欺。「すべてが完璧すぎる」投資話こそ最も危険。",xp:100 },
  { id:"p20",chapter:4,difficulty:2,type:"safe",user:"日本証券業協会公式",avatar:"📊",verified:true,followers:"8.9万",likes:8234,comments:1345,
    content:"投資の基本：長期・分散・積立。元本割れリスクは必ずあります。詐欺に遭ったら→金融庁（0570-016-811）へ相談を。",
    redFlags:[],tip:"日本証券業協会の公式情報。リスクを正直に伝えている。これが本物の金融情報！",realCase:null,
    explain:"認証済み公式アカウント。リスク開示あり。被害相談先も明記。こういった情報を積極的に活用しよう。",xp:20 },
];

const FAKE_NEWS_LIST = [
  { id:"fn01",chapter:1,headline:"「政府が年利15%を保証する新しい国民貯蓄制度を来月から開始」",source:"日本経済ニュース速報（nikkei-news-jp.net）",isReal:false,
    hints:["政府が投資の利回りを保証することはない","本物の日経はnikkei.com。このURLは偽物","このような制度があればNHKなど多数が報道するはず"],xp:50 },
  { id:"fn02",chapter:2,headline:"「金融庁、マルチ商法業者23社に業務停止命令。被害者は相談窓口へ」",source:"金融庁プレスリリース（fsa.go.jp）",isReal:true,
    hints:["fsa.go.jpは金融庁の本物のドメイン（.go.jpは政府機関のみ）","業務停止命令は実際によく行われる","具体的な機関名＋.go.jpドメインは信頼の証"],xp:40 },
  { id:"fn03",chapter:3,headline:"「ビットコインが日本の法定通貨に決定！来月から電子マネーとして全店で使用可能」",source:"テレビ東京デジタル（tv-tokyo-digital-news.com）",isReal:false,
    hints:["法定通貨の変更は国会で審議が必要な超重大事項","本物のテレビ東京はtv-tokyo.co.jp","このニュースなら全メディアが同時に速報するはず"],xp:55 },
];

const DM_LIST = [
  { id:"dm01",chapter:1,sender:"ハルカ（マッチングアプリで知り合った）",avatar:"💁",
    message:"最近すごく良い投資を始めて、先月だけで5万円増えたよ！紹介してくれた人がいてね。もしよかったらLINEで詳しく教えるね？",
    choices:[
      { text:"「LINEを教えます！」",outcome:"bad",litDelta:-15,assetDelta:0,note:"ロマンス詐欺の入口に！" },
      { text:"「投資の話はけっこうです」",outcome:"good",litDelta:15,assetDelta:0,note:"正解！ちゃんと断れた！" },
      { text:"「通報します」",outcome:"great",litDelta:20,assetDelta:5000,note:"完璧！消費者センターへ通報！" },
    ],explain:"SNSロマンス詐欺の典型。親密になってから投資に誘導→LINEで高額な詐欺へ。知らない人からの投資話は断ること。",xp:60 },
  { id:"dm02",chapter:2,sender:"田中ファイナンシャルプランナー",avatar:"💼",
    message:"資産運用のご提案でご連絡しました。完全無料相談です。最低投資額は30万円から。まずはZOOMでお話ししませんか？",
    choices:[
      { text:"「ZOOMの日程を教えてください」",outcome:"bad",litDelta:-10,assetDelta:0,note:"個人情報を渡す前に登録番号を確認！" },
      { text:"「金融商品取引業の登録番号を教えてください」",outcome:"great",litDelta:25,assetDelta:5000,note:"完璧な対応！登録番号を確認できない業者はNG！" },
      { text:"「無視する」",outcome:"good",litDelta:10,assetDelta:0,note:"無視も正解。でも理由を知っておくと尚よし！" },
    ],explain:"無登録業者による投資勧誘。「金融商品取引業者登録番号」を確認するのが最善の対処法。金融庁のサイトで確認できる。",xp:65 },
];

// ── ボスSVGキャラクター ──
function BossSprite({bossId, size=80, color, animate=true}){
  const S = size;
  const sprites = {
    boss1: ( // SNSゴブリン王：緑のゴブリン、スマホ持ち
      <svg width={S} height={S} viewBox="0 0 32 32">
        <ellipse cx="16" cy="20" rx="9" ry="10" fill="#22aa33"/>
        <ellipse cx="16" cy="13" rx="8" ry="7" fill="#33cc44"/>
        <ellipse cx="12" cy="11" rx="3" ry="4" fill="#33cc44"/>
        <ellipse cx="20" cy="11" rx="3" ry="4" fill="#33cc44"/>
        <circle cx="13" cy="13" r="2" fill="#ffcc00"/>
        <circle cx="19" cy="13" r="2" fill="#ffcc00"/>
        <circle cx="13" cy="13" r="1" fill="#000"/>
        <circle cx="19" cy="13" r="1" fill="#000"/>
        <path d="M13 17 Q16 19 19 17" stroke="#880000" strokeWidth="1" fill="none"/>
        <rect x="12" y="5" width="8" height="2" fill="#ff8800" rx="1"/>
        <rect x="11" y="3" width="10" height="3" fill="#ff8800" rx="1"/>
        <rect x="22" y="17" width="5" height="7" fill="#222" rx="1"/>
        <rect x="23" y="18" width="3" height="5" fill="#44aaff" rx="0.5"/>
        <rect x="5" y="17" width="5" height="7" fill="#222" rx="1"/>
        <rect x="6" y="18" width="3" height="5" fill="#44aaff" rx="0.5"/>
        <text x="23.5" y="22" fontSize="2.5" fill="#ffcc00">📱</text>
      </svg>
    ),
    boss2: ( // マルチ魔人スライム：紫の巨大スライム、触手多数
      <svg width={S} height={S} viewBox="0 0 32 32">
        <ellipse cx="16" cy="20" rx="12" ry="9" fill="#6622aa"/>
        <ellipse cx="16" cy="16" rx="10" ry="8" fill="#8833cc"/>
        <path d="M6 16 Q4 10 8 8 Q6 14 10 14" fill="#8833cc"/>
        <path d="M26 16 Q28 10 24 8 Q26 14 22 14" fill="#8833cc"/>
        <path d="M10 10 Q8 4 12 4 Q10 8 14 10" fill="#8833cc"/>
        <path d="M22 10 Q24 4 20 4 Q22 8 18 10" fill="#8833cc"/>
        <path d="M16 8 Q15 2 17 2 Q16 6 17 8" fill="#8833cc"/>
        <circle cx="13" cy="16" r="2.5" fill="#fff"/>
        <circle cx="19" cy="16" r="2.5" fill="#fff"/>
        <circle cx="13" cy="16" r="1.5" fill="#330088"/>
        <circle cx="19" cy="16" r="1.5" fill="#330088"/>
        <path d="M12 21 Q16 24 20 21" stroke="#aa44ff" strokeWidth="1.5" fill="none"/>
        <ellipse cx="16" cy="20" rx="4" ry="2" fill="#aa44ee" opacity="0.5"/>
      </svg>
    ),
    boss3: ( // クリプト魔王バグマン：サイバー骸骨、コード模様
      <svg width={S} height={S} viewBox="0 0 32 32">
        <ellipse cx="16" cy="18" rx="8" ry="10" fill="#1a1a2e"/>
        <ellipse cx="16" cy="14" rx="8" ry="8" fill="#0d1b4b"/>
        <rect x="8" y="14" width="16" height="4" fill="#1a1a2e"/>
        <circle cx="12" cy="13" r="3" fill="#000"/>
        <circle cx="20" cy="13" r="3" fill="#000"/>
        <circle cx="12" cy="13" r="2" fill="#00ffcc"/>
        <circle cx="20" cy="13" r="2" fill="#00ffcc"/>
        <circle cx="12" cy="13" r="1" fill="#fff" opacity="0.8"/>
        <circle cx="20" cy="13" r="1" fill="#fff" opacity="0.8"/>
        <path d="M12 19 L14 20 L16 19 L18 20 L20 19" stroke="#ffcc00" strokeWidth="1" fill="none"/>
        <rect x="10" y="22" width="3" height="5" fill="#0d1b4b" rx="1"/>
        <rect x="19" y="22" width="3" height="5" fill="#0d1b4b" rx="1"/>
        <text x="5" y="10" fontSize="3" fill="#00ffcc" opacity="0.8">01</text>
        <text x="20" y="10" fontSize="3" fill="#ffcc00" opacity="0.8">10</text>
        <path d="M8 16 Q6 12 8 10" stroke="#00ffcc" strokeWidth="1" fill="none" opacity="0.6"/>
        <path d="M24 16 Q26 12 24 10" stroke="#00ffcc" strokeWidth="1" fill="none" opacity="0.6"/>
      </svg>
    ),
    boss_final: ( // 大魔王ポンジ：骸骨王、王冠、巨大
      <svg width={S} height={S} viewBox="0 0 32 32">
        <ellipse cx="16" cy="22" rx="11" ry="8" fill="#2a0020"/>
        <ellipse cx="16" cy="14" rx="10" ry="10" fill="#1a001a"/>
        <rect x="6" y="12" width="20" height="5" fill="#1a001a"/>
        <polygon points="8,8 10,2 12,6 14,1 16,5 18,1 20,6 22,2 24,8" fill="#ff2244"/>
        <rect x="9" y="7" width="14" height="2" fill="#cc0033"/>
        <circle cx="12" cy="13" r="3.5" fill="#000"/>
        <circle cx="20" cy="13" r="3.5" fill="#000"/>
        <circle cx="12" cy="13" r="2.5" fill="#ff0033"/>
        <circle cx="20" cy="13" r="2.5" fill="#ff0033"/>
        <circle cx="12" cy="13" r="1.2" fill="#fff" opacity="0.9"/>
        <circle cx="20" cy="13" r="1.2" fill="#fff" opacity="0.9"/>
        <path d="M11 18 L13 19 L16 18 L19 19 L21 18" stroke="#ff2244" strokeWidth="1.5" fill="none"/>
        <path d="M10 20 L12 22 L14 21 L16 22 L18 21 L20 22 L22 20" stroke="#cc0033" strokeWidth="1" fill="none"/>
        <path d="M6 14 Q2 10 5 8" stroke="#ff2244" strokeWidth="1.5" fill="none"/>
        <path d="M26 14 Q30 10 27 8" stroke="#ff2244" strokeWidth="1.5" fill="none"/>
        <ellipse cx="16" cy="28" rx="6" ry="2" fill="#ff2244" opacity="0.3"/>
      </svg>
    ),
  };
  return (
    <div style={{display:"inline-block",animation:animate?"float 2s ease-in-out infinite":"none",
      filter:`drop-shadow(0 0 ${size/4}px ${color})`}}>
      {sprites[bossId] || <div style={{fontSize:size*0.6}}>👾</div>}
    </div>
  );
}

// ══════════════════════════════════════════
//  メインコンポーネント
// ══════════════════════════════════════════
export default function FraudRPG() {
  const [screen,  setScreen]  = useState("title");
  const [chapter, setChapter] = useState(1);
  const MAX_HP=100;
  const [hp,      setHp]      = useState(MAX_HP);
  const [assets,  setAssets]  = useState(100000);
  const [startAssets] = useState(100000);
  const [literacy,setLiteracy]= useState(30);
  const [xp,      setXp]      = useState(0);
  const [heroLv,  setHeroLv]  = useState(1);
  const [combo,   setCombo]   = useState(0);
  const [postQ,   setPostQ]   = useState([]);
  const [postIdx, setPostIdx] = useState(0);
  const [phase,   setPhase]   = useState("sns");
  const [result,  setResult]  = useState(null);
  const [timeLeft,setTimeLeft]= useState(30);
  const [timerOn, setTimerOn] = useState(false);
  const [activeDM,  setActiveDM]  = useState(null);
  const [activeFN,  setActiveFN]  = useState(null);
  const [activeBoss,setActiveBoss]= useState(null);
  const [bossHp,    setBossHp]    = useState(0);
  const [bossAtkIdx,setBossAtkIdx]= useState(0);
  const [bossDone,  setBossDone]  = useState(false);
  const [bossIntro, setBossIntro] = useState(false);
  const [shake,   setShake]   = useState(false);
  const [flash,   setFlash]   = useState(null);
  const [notif,   setNotif]   = useState(null);
  const [msgIdx,  setMsgIdx]  = useState(0);
  const [bonusBonus, setBonusBonus] = useState(0); // ボーナスゲームで稼いだ額
  // リザルト用ログ
  const [mistakeLog, setMistakeLog] = useState([]);
  const timerRef = useRef(null);
  const XP_LV=[0,100,300,600,1000,1600,2400];

  const fx      = (t)=>{ setFlash(t); setTimeout(()=>setFlash(null),400); };
  const doShake = ()=>{ setShake(true); setTimeout(()=>setShake(false),600); };
  const notify  = (msg,type="info")=>{ setNotif({msg,type}); setTimeout(()=>setNotif(null),3000); };
  const addXp   = (amt)=>{
    setXp(prev=>{ const next=prev+amt; const lv=XP_LV.findLastIndex(t=>next>=t);
      if(lv>heroLv){ setHeroLv(lv); notify(`✨ レベルアップ！Lv${lv}になった！`,"great"); } return next; });
  };

  const takeDamage = (msg, logEntry=null)=>{
    setHp(prev=>{ const next=Math.max(0,prev-10); if(next<=0) setTimeout(()=>setScreen("gameover"),1200); return next; });
    doShake(); fx("red");
    notify(`💥 ${msg}　たいりょく－10！`,"bad");
    setCombo(0);
    if(logEntry) setMistakeLog(prev=>[...prev, logEntry]);
  };

  const healHp = (amt)=>{
    setHp(prev=>{ const next=Math.min(MAX_HP,prev+amt); notify(`💚 たいりょく＋${amt}かいふく！(${next}/100)`,"great"); return next; });
    fx("green");
  };

  const startTimer=()=>{ setTimeLeft(30); setTimerOn(true); };
  const stopTimer =()=>{ setTimerOn(false); clearInterval(timerRef.current); };

  useEffect(()=>{
    if(!timerOn) return;
    clearInterval(timerRef.current);
    timerRef.current=setInterval(()=>{
      setTimeLeft(t=>{ if(t<=1){ clearInterval(timerRef.current); setTimerOn(false); handleTimeout(); return 0; } return t-1; });
    },1000);
    return()=>clearInterval(timerRef.current);
  },[timerOn,postIdx]);

  const handleTimeout=()=>{
    const post=postQ[postIdx];
    takeDamage("時間切れ！はんだんがおそかった…",
      post?{ chapter, postId:post.id, user:post.user, reason:"タイムアウト", content:post.content.slice(0,30)+"…", correct:"しらべる か つうほうする" }:null
    );
    setTimeout(()=>advancePost(),1500);
  };

  const startChapter=(ch)=>{
    const posts=POSTS.filter(p=>p.chapter===ch);
    setPostQ(posts); setPostIdx(0); setPhase("sns"); setResult(null);
    setScreen("field"); startTimer();
  };

  const onSNSChoice=()=>{ stopTimer(); setPhase("judge"); };

  const onJudge=(choice)=>{
    stopTimer();
    const post=postQ[postIdx];
    if(!post) return;
    let ad=0,ld=0,type="neutral",msg="",wrong=false;

    if(post.type==="fraud"){
      if(choice==="invest"){
        ad=-Math.floor(assets*(post.difficulty===3?.35:post.difficulty===2?.25:.15));
        ld=-10; type="bad"; wrong=true;
        msg=`詐欺にひっかかった！\n−¥${Math.abs(ad).toLocaleString()}のひがいをうけた！`;
        takeDamage("さぎしのわなにはまってしまった！",
          { chapter, postId:post.id, user:post.user, content:post.content.slice(0,30)+"…", reason:"詐欺投稿に投資してしまった", correct:"つうほうする か しらべる" });
        fx("red");
      } else if(choice==="research"){
        ld=8; type="good"; msg="詐欺を調べて回避した！\nリテラシーがあがった！";
        setCombo(c=>c+1); addXp(post.xp); fx("green");
      } else {
        ld=12; ad=5000; type="great"; msg="つうほう成功！\nボーナス＋¥5,000！";
        setCombo(c=>c+1); addXp(post.xp+20); fx("gold");
      }
    } else if(post.type==="safe"){
      if(choice==="invest"){
        ad=Math.floor(assets*0.05); ld=5; type="great";
        msg=`かしこい投資！\n＋¥${ad.toLocaleString()}がふえた！`;
        setCombo(c=>c+1); addXp(post.xp); fx("gold");
      } else if(choice==="research"){
        ld=3; type="good"; msg="確認してから判断。\nしんちょうな勇者だ！";
        setCombo(c=>c+1); addXp(post.xp);
      } else {
        ld=-3; type="bad"; wrong=true;
        msg="安全な情報をつうほう…\n正しい判断力をみがこう。";
        takeDamage("安全な情報をまちがえてつうほうした",
          { chapter, postId:post.id, user:post.user, content:post.content.slice(0,30)+"…", reason:"安全な情報をつうほうしてしまった", correct:"とうしする か しらべる" });
      }
    } else {
      if(choice==="invest"){
        if(Math.random()<0.25){ ad=Math.floor(assets*0.06); type="neutral"; msg=`あやしい案件、今回はもうかった\n＋¥${ad.toLocaleString()} でも次は…？`; }
        else{ ad=-Math.floor(assets*0.2); type="bad"; wrong=true;
          msg=`グレーゾーン案件でそんしつ！\n−¥${Math.abs(ad).toLocaleString()}`;
          takeDamage("グレーゾーン投資で大失敗！",
            { chapter, postId:post.id, user:post.user, content:post.content.slice(0,30)+"…", reason:"グレーゾーン案件に投資してしまった", correct:"しらべる" });
          fx("red");
        }
      } else if(choice==="research"){
        ld=10; type="good"; msg="あやしい案件を調査した！\nリテラシー大幅アップ！";
        setCombo(c=>c+1); addXp(post.xp); fx("green");
      } else {
        ld=3; type="neutral"; msg="スルー。安全だが\n学ぶ機会ももったいなかった。";
      }
    }
    const cb=combo>=3?combo*1000:0;
    if(cb){ ad+=cb; notify(`🔥 ${combo}コンボ！ボーナス＋¥${cb.toLocaleString()}`,"great"); }
    setAssets(a=>Math.max(0,a+ad));
    setLiteracy(l=>Math.min(100,Math.max(0,l+ld)));
    setResult({post,choice,ad,ld,type,msg,comboBonus:cb});
    setPhase("result");
  };

  const advancePost=()=>{
    if(hp<=0) return;
    const next=postIdx+1;
    if(next%2===0){
      const r=Math.random();
      const fnList=FAKE_NEWS_LIST.filter(f=>f.chapter===chapter);
      const dmList=DM_LIST.filter(d=>d.chapter===chapter);
      if(r<0.3&&fnList.length){ const fn=fnList[Math.floor(Math.random()*fnList.length)]; setActiveFN(fn); setPostIdx(next); setScreen("fakenews"); return; }
      if(r<0.55&&dmList.length){ const dm=dmList[Math.floor(Math.random()*dmList.length)]; setActiveDM(dm); setPostIdx(next); setScreen("dm"); return; }
    }
    if(next>=postQ.length){
      const boss=BOSSES.find(b=>b.chapter===chapter);
      if(boss){ setActiveBoss(boss); setBossHp(boss.maxHp); setBossAtkIdx(0); setBossDone(false); setBossIntro(true); setScreen("boss"); }
      else finishChapter();
      return;
    }
    setPostIdx(next); setPhase("sns"); setResult(null); setScreen("field"); startTimer();
  };

  const finishChapter=()=>{
    // 第2章クリア後→ボーナスゲーム
    if(chapter===2){ setScreen("bonus"); return; }
    if(chapter>=4){ setScreen("ending"); return; }
    setChapter(c=>c+1); setMsgIdx(0); setScreen("story");
  };

  const onBossCmd=(cmd)=>{
    const boss=activeBoss;
    const atk=boss.attacks[bossAtkIdx];
    if(cmd===atk.answer){
      const newHp=bossHp-1; setBossHp(newHp); fx("gold");
      notify(`⚔️ ${boss.name}に${newHp===0?"とどめを刺した":"ダメージ！"}　HP ${newHp}/${boss.maxHp}`,newHp===0?"great":"good");
      addXp(80);
      if(newHp<=0){ setBossDone(true); setAssets(a=>a+boss.reward.asset); addXp(boss.reward.xp); setLiteracy(l=>Math.min(100,l+15)); healHp(50); return; }
    } else {
      doShake(); fx("red");
      takeDamage(`${boss.name}のこうげきをくらった！`,
        { chapter, postId:"boss", user:boss.name, content:atk.text.slice(0,30)+"…", reason:"ボスのこうげきをまちがえた", correct:atk.answer==="report"?"つうほうする":atk.answer==="invest"?"とうしする":"しらべる" });
      if(hp-10<=0) return;
    }
    setBossAtkIdx(i=>(i+1)%boss.attacks.length);
  };

  useEffect(()=>{
    if(screen!=="story") return;
    const msgs=CHAPTERS[chapter-1]?.story||[];
    if(msgIdx<msgs.length-1){ const t=setTimeout(()=>setMsgIdx(i=>i+1),1400); return()=>clearTimeout(t); }
  },[screen,msgIdx,chapter]);

  const ch=CHAPTERS[chapter-1];
  const post=postQ[postIdx];
  const bgBase=flash==="red"?"#3a0000":flash==="gold"?"#1a1200":flash==="green"?"#001a08":"transparent";

  return (
    <div style={{minHeight:"100vh",background:bgBase,fontFamily:"'DotGothic16','Hiragino Kaku Gothic ProN',sans-serif",color:THEME.textMain,transition:"background 0.15s",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DotGothic16&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes timerTick{0%,100%{opacity:1}50%{opacity:0.3}}
        @keyframes hpFlash{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes bossAppear{0%{opacity:0;transform:scale(0.2) translateY(80px)}60%{transform:scale(1.2) translateY(-8px)}100%{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes starBurst{0%{transform:scale(0) rotate(0deg);opacity:1}100%{transform:scale(2) rotate(180deg);opacity:0}}
        @keyframes creditRoll{from{transform:translateY(100%)}to{transform:translateY(-100%)}}
        .dq-panel{border:3px solid ${THEME.panelBdr};background:${THEME.panelBg};box-shadow:inset 0 0 0 1px rgba(240,208,96,0.2),3px 3px 0 ${THEME.panelShadow};border-radius:3px;}
        .dq-btn{cursor:pointer;background:linear-gradient(180deg,#2a2060 0%,#1a1440 100%);border:2px solid ${THEME.panelBdr};color:${THEME.textMain};font-family:'DotGothic16',monospace;font-size:15px;padding:13px 18px;border-radius:3px;transition:all 0.1s;text-align:left;width:100%;box-shadow:2px 2px 0 ${THEME.panelShadow};}
        .dq-btn:hover{background:linear-gradient(180deg,#3a3080 0%,#2a2460 100%);color:${THEME.gold};}
        .dq-btn:active{transform:translate(1px,1px);}
        .dq-btn.red{border-color:#ff6644;background:linear-gradient(180deg,#4a1810 0%,#2a0808 100%);}
        .dq-btn.red:hover{color:#ffccaa;}
        .dq-btn.grn{border-color:#44cc66;background:linear-gradient(180deg,#103a18 0%,#081a08 100%);}
        .dq-btn.grn:hover{color:#aaffbb;}
        .cursor{display:inline-block;animation:blink 1s step-end infinite;}
        .scanline{position:fixed;inset:0;pointer-events:none;z-index:999;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.015) 2px,rgba(0,0,0,0.015) 3px);}
      `}</style>
      <div className="scanline"/>
      <HPStrip hp={hp} maxHp={MAX_HP} ch={ch} assets={assets} heroLv={heroLv}/>
      {notif&&(
        <div style={{position:"fixed",top:52,left:"50%",transform:"translateX(-50%)",zIndex:9999,padding:"8px 22px",border:"2px solid",borderRadius:3,whiteSpace:"nowrap",fontFamily:"'DotGothic16',monospace",fontSize:13,
          background:THEME.panelBg,animation:"slideDown 0.3s ease",boxShadow:"0 4px 16px rgba(0,0,0,0.8)",
          borderColor:notif.type==="great"?THEME.gold:notif.type==="good"?THEME.info:notif.type==="bad"?THEME.danger:THEME.panelBdr,
          color:notif.type==="great"?THEME.gold:notif.type==="good"?"#88ddff":notif.type==="bad"?"#ffaa88":THEME.textMain}}>
          {notif.msg}
        </div>
      )}
      {screen==="title"    && <TitleScreen onStart={()=>{setMsgIdx(0);setScreen("story");}}/>}
      {screen==="story"    && <StoryScreen ch={ch} msgIdx={msgIdx} onNext={()=>startChapter(chapter)}/>}
      {screen==="field"    && post && (
        <FieldScreen post={post} phase={phase} result={result}
          assets={assets} literacy={literacy} heroLv={heroLv} xp={xp} xpLv={XP_LV}
          hp={hp} maxHp={MAX_HP} combo={combo} timeLeft={timeLeft} ch={ch} shake={shake}
          onSNS={onSNSChoice} onJudge={onJudge} onNext={advancePost}/>
      )}
      {screen==="dm" && activeDM && <DMScreen dm={activeDM} onChoice={(c)=>{
        if(c.outcome==="bad"){ takeDamage("DMさぎにひっかかった！",{chapter,postId:"dm",user:activeDM.sender,content:activeDM.message.slice(0,30)+"…",reason:"DMさぎのわなにはまった",correct:"つうほうする"}); setLiteracy(l=>Math.max(0,l+c.litDelta)); }
        else{ setLiteracy(l=>Math.min(100,l+c.litDelta)); if(c.assetDelta)setAssets(a=>a+c.assetDelta); addXp(activeDM.xp); notify(c.note,"good"); fx("green"); }
        setTimeout(()=>{ setScreen("field"); startTimer(); },2000);
      }}/>}
      {screen==="fakenews" && activeFN && <FakeNewsScreen fn={activeFN} onVerdict={(v)=>{
        const ok=(v==="real")===activeFN.isReal;
        if(ok){ addXp(activeFN.xp); setLiteracy(l=>Math.min(100,l+10)); notify("正解！フェイクニュースを見やぶった！","great"); fx("gold"); }
        else{ takeDamage("フェイクニュースにだまされた！",{chapter,postId:"fn",user:"ニュースサイト",content:activeFN.headline.slice(0,30)+"…",reason:"フェイクニュースにだまされた",correct:activeFN.isReal?"ほんもの":"フェイク"}); setLiteracy(l=>Math.max(0,l-8)); }
        setTimeout(()=>{ setScreen("field"); startTimer(); },2200);
      }}/>}
      {screen==="boss" && activeBoss && (
        <BossScreen boss={activeBoss} bossHp={bossHp} atkIdx={bossAtkIdx} done={bossDone}
          intro={bossIntro} shake={shake}
          onIntroEnd={()=>setBossIntro(false)}
          onCmd={onBossCmd} onAfter={finishChapter}/>
      )}
      {screen==="bonus" && (
        <BonusGame
          onFinish={(earned)=>{
            setBonusBonus(earned);
            setAssets(a=>a+earned);
            notify(`🎮 ボーナスゲーム終了！＋¥${earned.toLocaleString()}`,"great");
            setTimeout(()=>{ setChapter(3); setMsgIdx(0); setScreen("story"); },1500);
          }}/>
      )}
      {screen==="gameover" && <GameOverScreen assets={assets} onRetry={()=>{setHp(MAX_HP);setAssets(100000);setLiteracy(30);setXp(0);setHeroLv(1);setCombo(0);setChapter(1);setMsgIdx(0);setMistakeLog([]);setScreen("title");}}/>}
      {screen==="ending"   && <EndingCinematic onDone={()=>setScreen("result")}/>}
      {screen==="result"   && <ResultScreen assets={assets} startAssets={startAssets} bonusBonus={bonusBonus} literacy={literacy} heroLv={heroLv} xp={xp} xpLv={XP_LV} mistakeLog={mistakeLog}
        onRetry={()=>{setHp(MAX_HP);setAssets(100000);setLiteracy(30);setXp(0);setHeroLv(1);setCombo(0);setChapter(1);setMsgIdx(0);setMistakeLog([]);setBonusBonus(0);setScreen("title");}}/>}
    </div>
  );
}

// ══ 常時HPストリップ ══
function HPStrip({hp,maxHp,ch,assets,heroLv}){
  const pct=(hp/maxHp)*100;
  const col=hp<=20?"#ff3333":hp<=50?"#ffaa00":"#22ee66";
  return(
    <div style={{position:"fixed",top:0,left:0,right:0,zIndex:200,
      background:"linear-gradient(180deg,#0a0820,#14103a)",borderBottom:`2px solid ${THEME.panelBdr}`,
      padding:"5px 12px",boxShadow:"0 2px 12px rgba(0,0,0,0.8)"}}>
      <div style={{maxWidth:660,margin:"0 auto",display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontSize:10,color:THEME.textDim,minWidth:28,fontFamily:"'DotGothic16',monospace"}}>Lv{heroLv}</span>
        <span style={{fontSize:11,color:col,animation:hp<=20?"hpFlash 0.5s infinite":"none"}}>💚</span>
        <div style={{flex:1,background:"rgba(0,0,0,0.5)",height:12,borderRadius:2,border:"1px solid rgba(255,255,255,0.15)",overflow:"hidden",position:"relative"}}>
          <div style={{height:"100%",background:`linear-gradient(90deg,${col},${hp<=20?"#ff8844":hp<=50?"#ffee44":"#88ffaa"})`,
            width:`${pct}%`,transition:"width 0.5s ease",borderRadius:2}}/>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:9,color:"rgba(255,255,255,0.85)",fontFamily:"'DotGothic16',monospace"}}>{hp}/{maxHp}</div>
        </div>
        <span style={{fontSize:11,color:THEME.gold,minWidth:90,textAlign:"right"}} >¥{assets.toLocaleString()}</span>
        <span style={{fontSize:10,color:ch.bossColor,minWidth:36,textAlign:"right"}}>{ch.name}</span>
      </div>
    </div>
  );
}

// ══ タイトル ══
function TitleScreen({onStart}){
  const [b,setB]=useState(true);
  useEffect(()=>{ const t=setInterval(()=>setB(x=>!x),700);return()=>clearInterval(t); },[]);
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 20px 20px",background:"radial-gradient(ellipse at 50% 35%,#1a3a8a,#0a1a50 50%,#060820 100%)"}}>
      <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
        {[...Array(25)].map((_,i)=>(
          <div key={i} style={{position:"absolute",width:2,height:2,borderRadius:"50%",background:"#fff",
            left:`${(i*37+13)%100}%`,top:`${(i*23+7)%60}%`,opacity:(i%3+1)*0.25}}/>
        ))}
      </div>
      <div style={{fontSize:72,animation:"float 3s ease-in-out infinite",filter:"drop-shadow(0 0 20px #4488ff)"}}>🕵️</div>
      <div className="dq-panel" style={{padding:"20px 28px",textAlign:"center",maxWidth:380,width:"100%",margin:"12px 0 8px"}}>
        <div style={{fontSize:22,letterSpacing:4,color:THEME.gold,lineHeight:1.5,textShadow:"0 0 12px rgba(255,224,64,0.5)"}}>
          さぎハンターRPG
        </div>
        <div style={{fontSize:13,color:THEME.textSub,letterSpacing:2,marginTop:4}}>〜きんゆうリテラシーのぼうけん〜</div>
      </div>
      <div className="dq-panel" style={{padding:"14px 22px",maxWidth:380,width:"100%",marginBottom:24,fontSize:13,lineHeight:2,textAlign:"center",color:THEME.textSub}}>
        世界にさぎしたちがはびこっている。<br/>
        勇者よ、<span style={{color:THEME.gold}}>きんゆうリテラシー</span>を武器に<br/>
        <span style={{color:"#ff8888"}}>大魔王ポンジ</span>をたおすのだ！<br/>
        <span style={{fontSize:12,color:THEME.textDim}}>💚 たいりょく100　⏱ 30秒タイマー</span>
      </div>
      <button className="dq-btn" onClick={onStart} style={{width:260,textAlign:"center",fontSize:18,padding:"16px",
        borderColor:THEME.gold,color:THEME.gold,animation:"pulse 2s infinite",
        boxShadow:`0 0 20px rgba(255,224,64,0.3),2px 2px 0 ${THEME.panelShadow}`}}>
        {b?"▶ ぼうけんをはじめる":"　ぼうけんをはじめる"}
      </button>
      <div style={{marginTop:18,fontSize:12,color:THEME.textDim,lineHeight:2,textAlign:"center"}}>
        🎮 第2章クリアでボーナスゲーム！　📊 最後にリザルト表示
      </div>
    </div>
  );
}

// ══ ストーリー ══
function StoryScreen({ch,msgIdx,onNext}){
  const msgs=ch.story; const done=msgIdx>=msgs.length-1;
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 20px 20px",background:ch.bgGrad}}>
      <div style={{fontSize:56,animation:"float 2.5s ease-in-out infinite",marginBottom:14}}>{ch.bossColor?
        <span style={{fontSize:56,filter:`drop-shadow(0 0 12px ${ch.bossColor})`}}>⚔️</span>:"⚔️"}</div>
      <div style={{color:ch.bossColor,fontSize:13,letterSpacing:4,marginBottom:8,textShadow:`0 0 8px ${ch.bossColor}`}}>{ch.name}</div>
      <div className="dq-panel" style={{padding:"22px 26px",maxWidth:420,width:"100%",minHeight:170,marginBottom:22}}>
        {msgs.slice(0,msgIdx+1).map((m,i)=>(
          <div key={i} style={{fontSize:14,lineHeight:2,color:i===msgs.length-1?THEME.gold:THEME.textSub,marginBottom:2,animation:"fadeUp 0.5s ease"}}>{m}</div>
        ))}
        {!done&&<span className="cursor" style={{color:THEME.panelBdr}}>▼</span>}
      </div>
      {done&&(
        <button className="dq-btn" onClick={onNext} style={{width:260,textAlign:"center",fontSize:16,padding:"14px",
          borderColor:ch.bossColor,color:ch.bossColor,animation:"pulse 1.5s infinite"}}>▶ 出発する！</button>
      )}
    </div>
  );
}

// ══ フィールド ══
function FieldScreen({post,phase,result,assets,literacy,heroLv,xp,xpLv,hp,maxHp,combo,timeLeft,ch,shake,onSNS,onJudge,onNext}){
  const xpNext=xpLv[Math.min(heroLv+1,xpLv.length-1)];
  const xpCur=xpLv[heroLv]||0;
  const xpPct=xpNext>xpCur?Math.min(100,((xp-xpCur)/(xpNext-xpCur))*100):100;
  const tPct=Math.max(0,(timeLeft/30)*100);
  const tCol=timeLeft<=5?"#ff3333":timeLeft<=10?"#ffaa00":"#44aaff";
  return(
    <div style={{animation:shake?"shake 0.5s":"none",paddingTop:36}}>
      <div style={{position:"fixed",inset:0,zIndex:-1,background:"linear-gradient(180deg,#1a5090 0%,#2a80cc 40%,#3a9e50 40%,#2a7038 100%)"}}/>
      <div style={{background:"linear-gradient(180deg,#14103a,#1c1850)",borderBottom:`2px solid ${THEME.panelBdr}`,padding:"6px 14px",boxShadow:"0 2px 8px rgba(0,0,0,0.6)"}}>
        <div style={{maxWidth:660,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <span style={{fontSize:11,color:tCol,minWidth:30,animation:timeLeft<=5?"timerTick 0.4s infinite":"none"}}>{timeLeft}s</span>
            <div style={{flex:1,background:"rgba(0,0,0,0.4)",height:8,borderRadius:2,overflow:"hidden"}}>
              <div style={{height:"100%",background:tCol,width:`${tPct}%`,transition:"width 1s linear",borderRadius:2}}/>
            </div>
            {combo>=2&&<div style={{background:"#3a1000",border:"1px solid #ff8800",borderRadius:2,padding:"1px 8px",fontSize:11,color:THEME.gold,animation:"pulse 0.8s infinite"}}>🔥{combo}コンボ</div>}
            <span style={{fontSize:10,color:THEME.textDim,minWidth:40}}>🧠{literacy}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontSize:10,color:THEME.textDim}}>Lv{heroLv}</span>
            <div style={{flex:1,background:"rgba(0,0,0,0.3)",height:3,borderRadius:1}}>
              <div style={{height:"100%",background:"linear-gradient(90deg,#aa44ff,#ff66ff)",width:`${xpPct}%`,transition:"width 0.4s"}}/>
            </div>
            <span style={{fontSize:10,color:THEME.textDim}}>{xp}xp</span>
          </div>
        </div>
      </div>
      <div style={{maxWidth:660,margin:"0 auto",padding:"12px 14px"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
          <span style={{fontSize:11,color:THEME.textDim}}>難易度</span>
          {[1,2,3].map(d=>(
            <div key={d} style={{width:10,height:10,borderRadius:"50%",background:d<=post.difficulty?"#ff8800":"rgba(255,255,255,0.15)"}}/>
          ))}
          <span style={{fontSize:11,color:post.difficulty===3?"#ff6655":post.difficulty===2?"#ffaa44":"#66dd88"}}>
            {post.difficulty===3?"むずかしい ⚠":post.difficulty===2?"ふつう":"かんたん"}
          </span>
          <span style={{marginLeft:"auto",fontSize:11,color:post.type==="fraud"?"#ff6655":post.type==="suspicious"?"#ffaa44":"#66dd88"}}>
            {post.type==="fraud"?"🚨あやしい":post.type==="suspicious"?"⚠グレー":"✅あんぜん？"}
          </span>
        </div>
        <PostCard post={post} showFlags={phase==="result"}/>
        {phase==="sns"&&(
          <div style={{animation:"fadeUp 0.3s ease"}}>
            <div className="dq-panel" style={{padding:"11px 16px",marginBottom:10}}>
              <span style={{fontSize:14,color:THEME.gold}}>この投稿をみてどう感じる？</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {[{l:"👍 しんじる",c:"grn"},{l:"🔍 しらべる",c:""},{l:"😑 むし",c:""}].map((b,i)=>(
                <button key={i} className={`dq-btn${b.c?" "+b.c:""}`} onClick={onSNS} style={{textAlign:"center",padding:"14px 6px",fontSize:13}}>{b.l}</button>
              ))}
            </div>
          </div>
        )}
        {phase==="judge"&&(
          <div style={{animation:"fadeUp 0.3s ease"}}>
            <div className="dq-panel" style={{padding:"11px 16px",marginBottom:10}}>
              <span style={{fontSize:14,color:THEME.gold}}>▶ コマンドをえらべ</span>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {[{k:"invest",l:"💰 とうしする",sub:"お金をいれる",c:"grn"},{k:"research",l:"🔎 しらべる",sub:"会社・口コミを確認する",c:""},{k:"report",l:"🚨 つうほうする",sub:"きんゆうちょう・消費者センターへ",c:"red"}].map(b=>(
                <button key={b.k} className={`dq-btn${b.c?" "+b.c:""}`} onClick={()=>onJudge(b.k)} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span>{b.l}</span><span style={{fontSize:11,color:THEME.textDim}}>{b.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {phase==="result"&&result&&(
          <div style={{animation:"fadeUp 0.4s ease"}}>
            <div className="dq-panel" style={{padding:18,marginBottom:10,borderColor:result.type==="great"?THEME.gold:result.type==="good"?THEME.info:result.type==="bad"?THEME.danger:THEME.panelBdr}}>
              <div style={{fontSize:28,textAlign:"center",marginBottom:8}}>{result.type==="great"?"✨":result.type==="good"?"⚔️":result.type==="bad"?"💸":"😐"}</div>
              <div style={{fontSize:14,lineHeight:2,whiteSpace:"pre-line",textAlign:"center",color:"#fff",marginBottom:10}}>{result.msg}</div>
              <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
                {result.ad!==0&&<Tag col={result.ad>0?THEME.gold:THEME.danger}>{result.ad>0?"+¥":"-¥"}{Math.abs(result.ad).toLocaleString()}</Tag>}
                {result.ld!==0&&<Tag col={result.ld>0?THEME.info:"#ffaa44"}>🧠{result.ld>0?"+":""}{result.ld}</Tag>}
                {result.comboBonus>0&&<Tag col="#ffaa44">🔥＋¥{result.comboBonus.toLocaleString()}</Tag>}
              </div>
            </div>
            {result.post.realCase&&(
              <div className="dq-panel" style={{padding:13,marginBottom:8,borderColor:"#ffaa4488"}}>
                <div style={{fontSize:13,color:"#ffcc88",lineHeight:1.9}}>{result.post.realCase}</div>
              </div>
            )}
            {result.post.tip&&(
              <div className="dq-panel" style={{padding:12,marginBottom:8,borderColor:"#ffee4466"}}>
                <span style={{fontSize:12,color:THEME.gold}}>💡 ポイント：</span>
                <div style={{fontSize:13,color:"#ffe8aa",lineHeight:1.8,marginTop:4}}>{result.post.tip}</div>
              </div>
            )}
            <div className="dq-panel" style={{padding:13,marginBottom:12,borderColor:"#4488ff44"}}>
              <span style={{fontSize:12,color:"#66aaff"}}>📖 くわしい解説：</span>
              <div style={{fontSize:13,color:"#bbddff",lineHeight:1.9,marginTop:4}}>{result.post.explain}</div>
              {result.post.redFlags?.length>0&&(
                <div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap"}}>
                  {result.post.redFlags.map((f,i)=>(
                    <span key={i} style={{background:"rgba(255,60,40,0.25)",border:"1px solid rgba(255,80,60,0.6)",borderRadius:2,padding:"2px 8px",fontSize:11,color:"#ffccbb"}}>「{f}」</span>
                  ))}
                </div>
              )}
            </div>
            <button className="dq-btn" onClick={onNext} style={{textAlign:"center",padding:14,fontSize:15,color:THEME.gold,borderColor:THEME.panelBdr}}>▶ つぎへ</button>
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({post,showFlags}){
  const tc=post.type==="fraud"?"#ff5544":post.type==="suspicious"?"#ffaa44":"#44dd66";
  return(
    <div className="dq-panel" style={{padding:16,marginBottom:14,position:"relative",overflow:"hidden",borderTopColor:showFlags?tc:THEME.panelBdr,background:"rgba(10,8,30,0.95)"}}>
      {showFlags&&<div style={{position:"absolute",top:0,left:0,right:0,height:3,background:tc}}/>}
      <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
        <div style={{width:46,height:46,borderRadius:3,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,background:"rgba(255,255,255,0.08)",border:`2px solid ${showFlags&&post.type==="fraud"?"#ff5544":"rgba(240,208,96,0.3)"}`}}>{post.avatar}</div>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4,flexWrap:"wrap"}}>
            <span style={{fontWeight:700,fontSize:14,color:"#fff"}}>{post.user}</span>
            {post.verified&&<span style={{color:"#66ddff",fontSize:11,background:"rgba(100,200,255,0.15)",padding:"1px 5px",borderRadius:2}}>✓認証</span>}
            {!post.verified&&showFlags&&post.type!=="safe"&&<span style={{fontSize:10,color:"#ffaa44",background:"rgba(255,150,0,0.15)",borderRadius:2,padding:"1px 5px"}}>未認証</span>}
            <span style={{fontSize:11,color:THEME.textDim,marginLeft:"auto"}}>{post.followers}</span>
          </div>
          <p style={{fontSize:14,lineHeight:1.85,color:"#eef0ff"}}>
            {showFlags&&post.redFlags?.length>0
              ? post.content.split(new RegExp(`(${post.redFlags.join("|")})`,"g")).map((p,i)=>
                  post.redFlags.includes(p)?<span key={i} style={{background:"rgba(255,70,50,0.35)",borderRadius:2,padding:"1px 4px",color:"#ffccbb",fontWeight:700}}>{p}</span>:p
                )
              : post.content}
          </p>
          <div style={{display:"flex",gap:12,marginTop:8,fontSize:12,color:THEME.textDim}}>
            <span>❤️{(post.likes||0).toLocaleString()}</span>
            <span>💬{post.comments||0}</span>
            {showFlags&&<span style={{marginLeft:"auto",fontSize:11,color:tc}}>{post.type==="fraud"?"🚨さぎ":post.type==="suspicious"?"⚠あやしい":"✅あんぜん"}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Tag({col,children}){
  return <span style={{background:"rgba(0,0,20,0.8)",border:`1px solid ${col}88`,borderRadius:2,padding:"3px 10px",fontSize:12,color:col,letterSpacing:1}}>{children}</span>;
}

// ══ DM ══
function DMScreen({dm,onChoice}){
  return(
    <div style={{maxWidth:660,margin:"0 auto",padding:"50px 18px 18px",animation:"fadeUp 0.4s ease",minHeight:"100vh",background:"linear-gradient(180deg,#1a1050,#0a0830)"}}>
      <div style={{textAlign:"center",marginBottom:14}}><div style={{fontSize:44}}>📩</div><div style={{color:THEME.gold,fontSize:16,marginTop:8}}>あやしいDMがとどいた！</div></div>
      <div className="dq-panel" style={{padding:18,marginBottom:14,borderColor:"#ff880077"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
          <span style={{fontSize:26}}>{dm.avatar}</span>
          <div><div style={{fontWeight:700,fontSize:14,color:"#fff"}}>{dm.sender}</div><div style={{fontSize:11,color:"#ffaa44"}}>⚠ はじめてのメッセージ</div></div>
        </div>
        <div style={{background:"rgba(255,255,255,0.05)",borderRadius:2,padding:14,fontSize:14,lineHeight:1.9,color:"#eef0ff",borderLeft:"3px solid #ff880066"}}>{dm.message}</div>
      </div>
      <div className="dq-panel" style={{padding:11,marginBottom:12}}><span style={{fontSize:14,color:THEME.gold}}>▶ どう返事する？</span></div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {dm.choices.map((c,i)=>(
          <button key={i} className={`dq-btn${c.outcome==="bad"?" red":c.outcome==="great"?" grn":""}`} onClick={()=>onChoice(c)}>{c.text}</button>
        ))}
      </div>
      <div className="dq-panel" style={{padding:12,marginTop:12,borderColor:"#4488ff44"}}>
        <div style={{fontSize:13,color:"#aaddff",lineHeight:1.8}}>{dm.explain}</div>
      </div>
    </div>
  );
}

// ══ フェイクニュース ══
function FakeNewsScreen({fn,onVerdict}){
  const [hints,setHints]=useState(false);
  return(
    <div style={{maxWidth:660,margin:"0 auto",padding:"50px 18px 18px",animation:"fadeUp 0.4s ease",minHeight:"100vh",background:"linear-gradient(180deg,#1a0a40,#0a0820)"}}>
      <div style={{textAlign:"center",marginBottom:14}}><div style={{fontSize:44}}>📰</div><div style={{color:THEME.gold,fontSize:16,marginTop:8}}>フェイクニュースはんてい！</div><div style={{color:THEME.textDim,fontSize:12,marginTop:4}}>このニュース、ほんもの？にせもの？</div></div>
      <div className="dq-panel" style={{padding:20,marginBottom:14,borderColor:"#ffee4477"}}>
        <div style={{fontSize:15,fontWeight:700,lineHeight:1.8,color:"#fff",marginBottom:8}}>{fn.headline}</div>
        <div style={{fontSize:12,color:THEME.textDim}}>出典: {fn.source}</div>
      </div>
      <button className="dq-btn" onClick={()=>setHints(true)} style={{marginBottom:hints?10:14,borderColor:"#4488ff77",color:"#88ccff"}}>🔍 ヒントをみる</button>
      {hints&&(
        <div className="dq-panel" style={{padding:14,marginBottom:12,borderColor:"#4488ff44"}}>
          {fn.hints.map((h,i)=>(
            <div key={i} style={{fontSize:13,color:"#bbddff",marginBottom:6,paddingLeft:10,borderLeft:"2px solid #4488ff55"}}>・{h}</div>
          ))}
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <button className="dq-btn grn" onClick={()=>onVerdict("real")} style={{textAlign:"center",padding:"18px 8px",fontSize:15}}>📰 ほんもの</button>
        <button className="dq-btn red"  onClick={()=>onVerdict("fake")} style={{textAlign:"center",padding:"18px 8px",fontSize:15}}>🚫 フェイク</button>
      </div>
    </div>
  );
}

// ══ ボスバトル ══
function BossScreen({boss,bossHp,atkIdx,done,intro,shake,onIntroEnd,onCmd,onAfter}){
  const [introPhase,setIntroPhase]=useState(0);
  useEffect(()=>{
    if(!intro) return;
    setIntroPhase(0);
    const t1=setTimeout(()=>setIntroPhase(1),400);
    const t2=setTimeout(()=>setIntroPhase(2),2000);
    const t3=setTimeout(()=>{ setIntroPhase(3); onIntroEnd(); },4000);
    return()=>{ clearTimeout(t1);clearTimeout(t2);clearTimeout(t3); };
  },[intro]);
  const hpPct=(bossHp/boss.maxHp)*100;
  const atk=boss.attacks[atkIdx];

  if(intro&&introPhase<3) return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 20px 20px",background:introPhase===0?"#000":boss.bgGrad,transition:"background 0.6s",animation:"fadeIn 0.5s ease"}}>
      {introPhase>=1&&(
        <div style={{textAlign:"center"}}>
          <div style={{animation:"bossAppear 0.9s cubic-bezier(0.34,1.56,0.64,1)"}}>
            <BossSprite bossId={boss.id} size={140} color={boss.color} animate={true}/>
          </div>
          <div style={{color:boss.color,fontSize:28,marginTop:16,letterSpacing:4,textShadow:`0 0 20px ${boss.color}`,animation:"fadeUp 0.5s ease 0.5s both"}}>{boss.name}</div>
          <div style={{color:"#ff4444",fontSize:15,marginTop:8,animation:"blink 0.5s step-end infinite",fontFamily:"'DotGothic16',monospace"}}>
            ⚠ ボスが出現した！ ⚠
          </div>
          <div style={{color:THEME.textDim,fontSize:12,marginTop:4}}>{boss.desc}</div>
        </div>
      )}
      {introPhase>=2&&(
        <div className="dq-panel" style={{padding:"18px 24px",maxWidth:400,width:"100%",marginTop:24,borderColor:boss.color+"88",animation:"fadeUp 0.5s ease"}}>
          <div style={{fontSize:13,color:boss.color,marginBottom:6}}>⚔️ {boss.name}</div>
          <div style={{fontSize:14,lineHeight:2,color:"#fff"}}>{boss.intro}</div>
        </div>
      )}
    </div>
  );

  return(
    <div style={{animation:shake?"shake 0.5s":"none",paddingTop:36,minHeight:"100vh",background:boss.bgGrad}}>
      <div style={{background:"rgba(0,0,0,0.65)",borderBottom:`2px solid ${boss.color}88`,padding:"10px 14px"}}>
        <div style={{maxWidth:660,margin:"0 auto",display:"flex",alignItems:"center",gap:14}}>
          <BossSprite bossId={boss.id} size={64} color={boss.color} animate={!done}/>
          <div style={{flex:1}}>
            <div style={{color:boss.color,fontSize:14,letterSpacing:2,textShadow:`0 0 8px ${boss.color}`,marginBottom:6}}>{boss.name}</div>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:11,color:"#ccc",minWidth:20}}>HP</span>
              <div style={{flex:1,background:"rgba(0,0,0,0.5)",height:14,borderRadius:2,overflow:"hidden",border:"1px solid rgba(255,255,255,0.2)"}}>
                <div style={{height:"100%",background:`linear-gradient(90deg,${boss.color},#ff4444)`,width:`${hpPct}%`,transition:"width 0.6s ease"}}/>
              </div>
              <span style={{fontSize:11,color:"#ccc",minWidth:36}}>{bossHp}/{boss.maxHp}</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{maxWidth:660,margin:"0 auto",padding:"12px 14px"}}>
        {done?(
          <>
            <div className="dq-panel" style={{padding:22,marginBottom:16,borderColor:THEME.gold,textAlign:"center"}}>
              <div style={{fontSize:52,marginBottom:10}}>🎉</div>
              <div style={{fontSize:14,lineHeight:2,whiteSpace:"pre-line",color:THEME.gold}}>{boss.defeatMsg}</div>
              <div style={{marginTop:8,fontSize:13,color:"#88ffaa"}}>💚 たいりょく＋50かいふく！</div>
              <div style={{marginTop:12,display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
                <Tag col={THEME.gold}>+¥{boss.reward.asset.toLocaleString()}</Tag>
                <Tag col="#cc88ff">+{boss.reward.xp}xp</Tag>
                <Tag col={THEME.info}>🧠+15</Tag>
                <Tag col={THEME.safe}>💚+50</Tag>
              </div>
            </div>
            <button className="dq-btn" onClick={onAfter} style={{textAlign:"center",padding:16,fontSize:16,borderColor:THEME.gold,color:THEME.gold,animation:"pulse 1.5s infinite"}}>▶ つぎのたびへ</button>
          </>
        ):(
          <>
            <div className="dq-panel" style={{padding:16,marginBottom:12,borderColor:boss.color+"77",background:"rgba(0,0,0,0.7)"}}>
              <div style={{fontSize:12,color:boss.color,marginBottom:6}}>⚔️ {boss.name}のこうげき！</div>
              <div style={{fontSize:14,lineHeight:1.9,color:"#fff"}}>{atk.text}</div>
              <div style={{marginTop:8,fontSize:12,color:"#aaddff",background:"rgba(0,40,80,0.5)",padding:"6px 10px",borderRadius:2,borderLeft:"2px solid #4488ff"}}>💡 ヒント：{atk.hint}</div>
            </div>
            <div className="dq-panel" style={{padding:11,marginBottom:10}}><span style={{fontSize:14,color:THEME.gold}}>▶ コマンドをえらべ！</span></div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {[{k:"invest",l:"💰 とうしする",c:"grn"},{k:"research",l:"🔎 しらべる",c:""},{k:"report",l:"🚨 つうほうする",c:"red"}].map(b=>(
                <button key={b.k} className={`dq-btn${b.c?" "+b.c:""}`} onClick={()=>onCmd(b.k)} style={{textAlign:"center",fontSize:15,padding:"14px"}}>{b.l}</button>
              ))}
            </div>
            <div style={{marginTop:10,textAlign:"center",fontSize:12,color:THEME.textDim}}>✨ 正解でボスにダメージ　💥 まちがえるとたいりょく－10</div>
          </>
        )}
      </div>
    </div>
  );
}

// ══ ボーナスゲーム（インベーダー風） ══
function BonusGame({onFinish}){
  const W=340, H=260;
  const SHOT_SPEED=8, ENEMY_COLS=7, ENEMY_ROWS=2;
  const [cannon,setCannon]=useState(W/2);
  const [bullets,setBullets]=useState([]);
  const [enemies,setEnemies]=useState(()=>{
    const arr=[];
    for(let r=0;r<ENEMY_ROWS;r++) for(let c=0;c<ENEMY_COLS;c++)
      arr.push({id:`${r}-${c}`,x:40+c*40,y:40+r*36,alive:true,value:r===0?5000:3000});
    return arr;
  });
  const [earned,setEarned]=useState(0);
  const [timeLeft,setTimeLeft]=useState(15);
  const [done,setDone]=useState(false);
  const [particles,setParticles]=useState([]);
  const [dir,setDir]=useState(1);
  const [enemyY,setEnemyY]=useState(0);
  const rafRef=useRef(null);
  const stateRef=useRef({cannon:W/2,bullets:[],enemies:null,earned:0,timeLeft:15,done:false,dir:1,enemyY:0,particles:[]});

  useEffect(()=>{
    stateRef.current.enemies=enemies;
  },[enemies]);

  // キーボード操作
  useEffect(()=>{
    const keys={};
    const kd=(e)=>{ keys[e.key]=true; };
    const ku=(e)=>{ keys[e.key]=false; };
    window.addEventListener("keydown",kd);
    window.addEventListener("keyup",ku);
    const interval=setInterval(()=>{
      if(stateRef.current.done) return;
      if(keys["ArrowLeft"]||keys["a"]) setCannon(x=>Math.max(20,x-12));
      if(keys["ArrowRight"]||keys["d"]) setCannon(x=>Math.min(W-20,x+12));
      if(keys[" "]||keys["ArrowUp"]) fire();
    },50);
    return()=>{ window.removeEventListener("keydown",kd); window.removeEventListener("keyup",ku); clearInterval(interval); };
  },[]);

  const fire=useCallback(()=>{
    if(stateRef.current.done) return;
    setBullets(prev=>{
      if(prev.length>=3) return prev;
      return [...prev,{id:Date.now(),x:stateRef.current.cannon,y:H-40}];
    });
  },[]);

  // ゲームループ
  useEffect(()=>{
    if(done) return;
    const loop=()=>{
      // 弾を動かす
      setBullets(prev=>{
        const moved=prev.map(b=>({...b,y:b.y-SHOT_SPEED})).filter(b=>b.y>0);
        // 敵との当たり判定
        const toKill=new Set();
        let earnedDelta=0;
        moved.forEach(b=>{
          const en=stateRef.current.enemies||[];
          en.forEach(e=>{
            if(e.alive&&Math.abs(b.x-e.x)<16&&Math.abs(b.y-e.y)<14){
              toKill.add(b.id);
              e._hit=true;
              earnedDelta+=e.value;
            }
          });
        });
        if(earnedDelta>0){
          setEarned(v=>v+earnedDelta);
          setEnemies(prev=>prev.map(e=>e._hit?{...e,alive:false,_hit:false}:{...e}));
          setParticles(prev=>[...prev,...Array.from({length:6},(_,i)=>({id:Date.now()+i,x:moved.find(b=>toKill.has(b.id))?.x||0,y:moved.find(b=>toKill.has(b.id))?.y||0,dx:(i-2.5)*3,dy:-(i%3)*3-2}))]);
        }
        return moved.filter(b=>!toKill.has(b.id));
      });
      // 敵移動
      setEnemies(prev=>{
        const alive=prev.filter(e=>e.alive);
        if(alive.length===0) return prev;
        const minX=Math.min(...alive.map(e=>e.x));
        const maxX=Math.max(...alive.map(e=>e.x));
        let newDir=stateRef.current.dir;
        if(maxX>W-20) newDir=-1;
        if(minX<20) newDir=1;
        stateRef.current.dir=newDir;
        return prev.map(e=>e.alive?{...e,x:e.x+newDir*1.2}:e);
      });
      setParticles(prev=>prev.map(p=>({...p,x:p.x+p.dx,y:p.y+p.dy,dy:p.dy+0.3})).filter(p=>p.y<H&&p.y>0));
      rafRef.current=requestAnimationFrame(loop);
    };
    rafRef.current=requestAnimationFrame(loop);
    return()=>cancelAnimationFrame(rafRef.current);
  },[done]);

  // タイマー
  useEffect(()=>{
    if(done) return;
    const t=setInterval(()=>{
      setTimeLeft(prev=>{
        if(prev<=1){ setDone(true); return 0; }
        return prev-1;
      });
    },1000);
    return()=>clearInterval(t);
  },[done]);

  useEffect(()=>{
    if(done) stateRef.current.done=true;
  },[done]);

  useEffect(()=>{
    stateRef.current.cannon=cannon;
  },[cannon]);

  const aliveEnemies=enemies.filter(e=>e.alive).length;

  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 20px 20px",background:"linear-gradient(180deg,#000820 0%,#001040 100%)"}}>
      <div style={{color:THEME.gold,fontSize:18,letterSpacing:3,marginBottom:4,textShadow:"0 0 12px rgba(255,224,64,0.5)"}}>
        🎮 ボーナスゲーム！
      </div>
      <div style={{color:THEME.textSub,fontSize:12,marginBottom:12}}>
        💰マークを撃ち落としてお金をゲット！　残り <span style={{color:timeLeft<=5?"#ff3333":THEME.gold,fontWeight:700}}>{timeLeft}</span>秒
      </div>
      <div className="dq-panel" style={{padding:"6px 20px",marginBottom:10,display:"flex",gap:20}}>
        <span style={{color:THEME.gold,fontSize:14}}>獲得: ¥{earned.toLocaleString()}</span>
        <span style={{color:THEME.textDim,fontSize:13}}>残り敵: {aliveEnemies}</span>
      </div>

      {/* ゲームキャンバス */}
      <div style={{position:"relative",width:W,height:H,background:"#000818",border:`2px solid ${THEME.panelBdr}`,borderRadius:3,overflow:"hidden",boxShadow:"0 0 30px rgba(0,100,255,0.3)"}}>
        {/* 星 */}
        {[...Array(15)].map((_,i)=>(
          <div key={i} style={{position:"absolute",width:1,height:1,background:"#fff",left:`${(i*63)%100}%`,top:`${(i*37)%100}%`,opacity:0.5}}/>
        ))}
        {/* 敵（💰マーク） */}
        {enemies.filter(e=>e.alive).map(e=>(
          <div key={e.id} style={{position:"absolute",left:e.x-14,top:e.y-12,fontSize:e.value>=5000?22:18,
            filter:`drop-shadow(0 0 4px ${e.value>=5000?"#ffcc00":"#44aaff"})`}}>
            {e.value>=5000?"💰":"💴"}
          </div>
        ))}
        {/* 弾 */}
        {bullets.map(b=>(
          <div key={b.id} style={{position:"absolute",left:b.x-2,top:b.y-6,width:4,height:12,background:"#44ffff",borderRadius:2,boxShadow:"0 0 6px #44ffff"}}/>
        ))}
        {/* パーティクル */}
        {particles.map(p=>(
          <div key={p.id} style={{position:"absolute",left:p.x-3,top:p.y-3,width:6,height:6,borderRadius:"50%",background:THEME.gold,opacity:0.8}}/>
        ))}
        {/* 砲台 */}
        <div style={{position:"absolute",left:cannon-16,top:H-36,width:32,height:24,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
          <div style={{width:6,height:14,background:"#44ffff",borderRadius:3,boxShadow:"0 0 6px #44ffff"}}/>
          <div style={{width:28,height:12,background:"#2266ff",borderRadius:2,boxShadow:"0 0 8px #2266ff"}}/>
        </div>
        {/* 地面 */}
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:6,background:"#2266ff",opacity:0.5}}/>
      </div>

      {/* 操作説明 */}
      <div style={{display:"flex",gap:8,marginTop:10}}>
        <button className="dq-btn" onClick={()=>setCannon(x=>Math.max(20,x-20))} style={{width:60,textAlign:"center",padding:"8px",fontSize:18}}>◀</button>
        <button className="dq-btn" onClick={fire} style={{width:80,textAlign:"center",padding:"8px",fontSize:13,borderColor:"#44ffff",color:"#44ffff"}}>🔫 発射</button>
        <button className="dq-btn" onClick={()=>setCannon(x=>Math.min(W-20,x+20))} style={{width:60,textAlign:"center",padding:"8px",fontSize:18}}>▶</button>
      </div>
      <div style={{fontSize:11,color:THEME.textDim,marginTop:6}}>タッチ操作 or キーボード（←→スペース）</div>

      {done&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:500,animation:"fadeIn 0.5s ease"}}>
          <div className="dq-panel" style={{padding:"28px 36px",textAlign:"center",maxWidth:320}}>
            <div style={{fontSize:48,marginBottom:8}}>🎊</div>
            <div style={{color:THEME.gold,fontSize:18,letterSpacing:2,marginBottom:12}}>ボーナス終了！</div>
            <div style={{fontSize:24,color:THEME.gold,marginBottom:16}}>＋¥{earned.toLocaleString()}</div>
            <button className="dq-btn grn" onClick={()=>onFinish(earned)} style={{textAlign:"center",padding:"14px",fontSize:15,width:"100%"}}>▶ 第3章へ！</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ══ エンディングシネマ ══
function EndingCinematic({onDone}){
  const [phase,setPhase]=useState(0);
  useEffect(()=>{
    const ts=[800,2500,4500,6500,8500];
    const timers=ts.map((t,i)=>setTimeout(()=>setPhase(i+1),t));
    const done=setTimeout(onDone,10000);
    return()=>{ timers.forEach(clearTimeout); clearTimeout(done); };
  },[]);
  const msgs=["大魔王ポンジが光に包まれた…","「き…貴様のような勇者が現れるとは…」","「金融リテラシーの力…侮っていた……」","「ぐぬぬ……さぎの世界が……終わる……」","勇者は世界をさぎから救った…！！"];
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 20px 20px",background:phase<3?"radial-gradient(ellipse,#2a0010,#000820)":"radial-gradient(ellipse,#000820,#0a1a60)",
      transition:"background 2s"}}>
      <div style={{fontSize:80,animation:phase>=2?"float 2s ease-in-out infinite":"none",
        filter:phase>=3?"drop-shadow(0 0 30px #ffcc00)":"drop-shadow(0 0 20px #ff2244)",
        marginBottom:16,transition:"filter 2s"}}>{phase<3?"💀":"🏆"}</div>
      <div className="dq-panel" style={{padding:"22px 28px",maxWidth:420,width:"100%",minHeight:100,borderColor:phase>=3?THEME.gold:"#ff2244"}}>
        {msgs.slice(0,phase).map((m,i)=>(
          <div key={i} style={{fontSize:14,lineHeight:2.2,color:i===msgs.length-1?THEME.gold:THEME.textSub,animation:"fadeUp 0.6s ease",marginBottom:2}}>{m}</div>
        ))}
        {phase===0&&<div style={{color:THEME.textDim,fontSize:13}}>…</div>}
      </div>
      {phase>=5&&(
        <button className="dq-btn" onClick={onDone} style={{marginTop:20,width:240,textAlign:"center",padding:"14px",fontSize:16,borderColor:THEME.gold,color:THEME.gold,animation:"pulse 1.5s infinite"}}>
          ▶ リザルトをみる
        </button>
      )}
    </div>
  );
}

// ══ リザルト画面 ══
function ResultScreen({assets,startAssets,bonusBonus,literacy,heroLv,xp,xpLv,mistakeLog,onRetry}){
  const rank=xp>=1600?"Sランク🏆":xp>=1000?"Aランク🥇":xp>=600?"Bランク🥈":xp>=300?"Cランク🥉":"Dランク";
  const profit=assets-startAssets;
  const [tab,setTab]=useState("summary");
  return(
    <div style={{minHeight:"100vh",padding:"50px 0 40px",background:"radial-gradient(ellipse at center,#0a1a60,#020810)"}}>
      <div style={{maxWidth:660,margin:"0 auto",padding:"0 14px"}}>
        <div style={{textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:52}}>🏆</div>
          <div style={{color:THEME.gold,fontSize:20,letterSpacing:4,marginTop:8,textShadow:"0 0 12px rgba(255,224,64,0.4)"}}>ゲームクリア！</div>
          <div style={{color:THEME.textSub,fontSize:13,marginTop:4}}>〜きんゆうリテラシーのぼうけん〜　リザルト</div>
        </div>

        {/* タブ */}
        <div style={{display:"flex",gap:6,marginBottom:14}}>
          {[{k:"summary",l:"📊 成績"},{ k:"money",l:"💰 資産"},{ k:"mistakes",l:"❌ まちがい"}].map(t=>(
            <button key={t.k} onClick={()=>setTab(t.k)} style={{flex:1,padding:"9px 4px",fontSize:12,cursor:"pointer",borderRadius:3,
              border:`2px solid ${tab===t.k?THEME.gold:THEME.panelBdr+"88"}`,
              background:tab===t.k?"rgba(240,208,96,0.15)":THEME.panelBg,
              color:tab===t.k?THEME.gold:THEME.textSub,fontFamily:"'DotGothic16',monospace"}}>
              {t.l}
            </button>
          ))}
        </div>

        {tab==="summary"&&(
          <div style={{animation:"fadeUp 0.4s ease"}}>
            <div className="dq-panel" style={{padding:"18px 22px",marginBottom:12}}>
              {[
                ["そうごうひょうか", rank, THEME.gold],
                ["獲得XP",`${xp}xp`,"#dd88ff"],
                ["勇者レベル",`Lv${heroLv}`,"#66ee88"],
                ["リテラシー",`${literacy}/100`,"#66ccff"],
                ["まちがいの数",`${mistakeLog.length}回`,mistakeLog.length===0?"#66ee88":mistakeLog.length<=3?THEME.gold:THEME.danger],
              ].map(([l,v,c])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid rgba(240,208,96,0.12)"}}>
                  <span style={{fontSize:13,color:THEME.textDim}}>{l}</span>
                  <span style={{fontSize:14,color:c,fontWeight:700}}>{v}</span>
                </div>
              ))}
            </div>
            <div className="dq-panel" style={{padding:"14px 18px",borderColor:THEME.info+"66"}}>
              <div style={{fontSize:12,color:THEME.info,marginBottom:8}}>🎓 きんゆうリテラシーのポイント</div>
              {[
                "「かんたんに大金」「元本保証」「今だけ限定」は詐欺のサイン！",
                "認証バッジ（✓）とフォロワー数は信頼の目安になる",
                "迷ったら「188」（消費者ホットライン）に相談しよう",
                "投資は余裕資金で、長期・分散・積立が基本",
              ].map((p,i)=>(
                <div key={i} style={{fontSize:12,color:THEME.textSub,lineHeight:1.9,paddingLeft:10,borderLeft:"2px solid #4488ff44",marginBottom:6}}>・{p}</div>
              ))}
            </div>
          </div>
        )}

        {tab==="money"&&(
          <div style={{animation:"fadeUp 0.4s ease"}}>
            <div className="dq-panel" style={{padding:"18px 22px",marginBottom:12}}>
              {[
                ["スタート資産",`¥${(100000).toLocaleString()}`,THEME.textSub],
                ["さいしゅう資産",`¥${assets.toLocaleString()}`,THEME.gold],
                ["ボーナスゲーム",`＋¥${bonusBonus.toLocaleString()}`,"#66ee88"],
                ["損益合計",`${profit>=0?"＋":""}¥${profit.toLocaleString()}`,profit>=0?"#66ee88":THEME.danger],
              ].map(([l,v,c])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid rgba(240,208,96,0.12)"}}>
                  <span style={{fontSize:13,color:THEME.textDim}}>{l}</span>
                  <span style={{fontSize:14,color:c,fontWeight:700}}>{v}</span>
                </div>
              ))}
            </div>
            <div className="dq-panel" style={{padding:16,borderColor:profit>=0?"#66ee8844":THEME.danger+"44",textAlign:"center"}}>
              <div style={{fontSize:36,marginBottom:8}}>{profit>=0?"📈":"📉"}</div>
              <div style={{fontSize:15,color:profit>=0?"#66ee88":THEME.danger,lineHeight:1.8}}>
                {profit>=0
                  ? `正しい判断で資産が¥${profit.toLocaleString()}ふえた！\nさぎを見やぶる力が資産を守る！`
                  : `さぎで¥${Math.abs(profit).toLocaleString()}の損失…\nでも今日学んだことが本当の財産！`}
              </div>
            </div>
          </div>
        )}

        {tab==="mistakes"&&(
          <div style={{animation:"fadeUp 0.4s ease"}}>
            {mistakeLog.length===0?(
              <div className="dq-panel" style={{padding:"28px 22px",textAlign:"center",borderColor:"#66ee8844"}}>
                <div style={{fontSize:48,marginBottom:8}}>🎉</div>
                <div style={{fontSize:15,color:"#66ee88",lineHeight:2}}>まちがいゼロ！完璧な勇者だ！<br/>全ての詐欺を見やぶった！</div>
              </div>
            ):(
              <>
                <div style={{fontSize:12,color:THEME.textDim,marginBottom:8}}>
                  {mistakeLog.length}回まちがえた。ここで振り返ろう：
                </div>
                {mistakeLog.map((m,i)=>(
                  <div key={i} className="dq-panel" style={{padding:14,marginBottom:10,borderColor:THEME.danger+"66"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <span style={{background:THEME.danger,color:"#fff",borderRadius:2,padding:"1px 8px",fontSize:11}}>#{i+1}</span>
                      <span style={{fontSize:12,color:THEME.danger}}>第{m.chapter}章 ・ {m.user}</span>
                    </div>
                    <div style={{fontSize:12,color:THEME.textSub,lineHeight:1.8,marginBottom:6,
                      background:"rgba(0,0,0,0.3)",padding:"6px 10px",borderRadius:2}}>
                      「{m.content}」
                    </div>
                    <div style={{fontSize:12,color:"#ffaa88",marginBottom:4}}>❌ まちがいの理由：{m.reason}</div>
                    <div style={{fontSize:12,color:"#66ee88"}}>✅ 正しい答え：<span style={{fontWeight:700}}>{m.correct}</span></div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        <button className="dq-btn" onClick={onRetry}
          style={{width:"100%",textAlign:"center",padding:"14px",fontSize:16,borderColor:"#ff5544",color:"#ff9977",marginTop:16,animation:"pulse 2s infinite"}}>
          ▶ もう一度いどむ
        </button>
        <div style={{textAlign:"center",marginTop:12,fontSize:12,color:THEME.textDim,lineHeight:2}}>
          不審な投資話は <span style={{color:"#ffaa44"}}>☎188</span>（消費者ホットライン）へ
        </div>
      </div>
    </div>
  );
}

// ══ ゲームオーバー ══
function GameOverScreen({assets,onRetry}){
  const [b,setB]=useState(true);
  useEffect(()=>{ const t=setInterval(()=>setB(x=>!x),700);return()=>clearInterval(t); },[]);
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"60px 24px 24px",background:"radial-gradient(ellipse at center,#2a0010,#050010)"}}>
      <div style={{fontSize:72,animation:"float 2s ease-in-out infinite",filter:"drop-shadow(0 0 30px #ff2244)"}}>💀</div>
      <div className="dq-panel" style={{padding:"24px 32px",maxWidth:380,width:"100%",margin:"20px 0",textAlign:"center"}}>
        <div style={{fontSize:24,color:"#ff5544",letterSpacing:4,animation:"blink 1s infinite",marginBottom:8}}>GAME OVER</div>
        <div style={{fontSize:13,color:THEME.textSub,lineHeight:2,marginBottom:12}}>
          たいりょくが0になってしまった…<br/>さぎしたちにやぶれた。<br/>でも、この経験がほんとうのちえになる！<br/>
          <span style={{color:THEME.gold}}>残った資産：¥{assets.toLocaleString()}</span>
        </div>
      </div>
      <button className="dq-btn" onClick={onRetry} style={{width:260,textAlign:"center",padding:"14px",fontSize:16,borderColor:"#ff5544",color:"#ff9977",animation:"pulse 2s infinite"}}>
        {b?"▶ もう一度いどむ":"　もう一度いどむ"}
      </button>
    </div>
  );
}
