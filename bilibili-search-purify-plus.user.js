// ==UserScript==
// @name         B站搜索纯净版 Plus · 连续下滑
// @namespace    local.bilibili.search.purify.plus
// @version      4.2.0
// @author       kaaiyuki117 (BiliSift maintainer)
// @homepageURL  https://github.com/kaaiyuki117/BiliSift
// @supportURL   https://github.com/kaaiyuki117/BiliSift/issues
// @updateURL    https://raw.githubusercontent.com/kaaiyuki117/BiliSift/main/bilibili-search-purify-plus.user.js
// @downloadURL  https://raw.githubusercontent.com/kaaiyuki117/BiliSift/main/bilibili-search-purify-plus.user.js
// @description  综合/视频搜索：标题精准、强弱关联、黑名单、去重与自动续页
// @match        https://search.bilibili.com/*
// @run-at       document-end
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @license      MIT
// ==/UserScript==
// Based on houliabc/bilibili-search-purify v3.11 (blacklists).
// Mode design inspired by NEPHERAovo/bilibili-search-fix; independent implementation.
/*
MIT License

Copyright (c) 2026 厚礼

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
    'use strict';
    if (window !== window.top) return;
    // Optional legacy title presets. No preloaded creator names.
    const BLACKLIST_WORDS = [
        /姿势/, /坚持\d+分钟/, /好色/, /畜生/, /擦边/, /福利/, /漏/, /丝袜/, /黑丝/, /白丝/,
        /性感/, /走光/, /露底/, /诱惑/, /大长腿/, /腿控/, /足控/, /烧鸡/, /懂的都懂/,
        /老司机/, /车牌/, /福利姬/, /深夜/, /女友/, /绿茶/, /肉丝/, /网袜/, /蕾丝/,
        /深V/, /事业线/, /真空/, /凸点/, /私拍/, /挑逗/, /调情/, /情趣/, /内衣/, /睡衣/,
        /泳装/, /比基尼/, /火辣/, /暴露/, /清凉/, /撩人/, /魅惑/, /玉足/, /软色情/,
        /擦边球/, /打擦边/, /私密/, /私处/, /暧昧/, /技师/,

        /震惊/, /颠覆认知/, /离谱/, /天花板/, /破防/, /绝绝子/, /封神/, /吓尿/, /看呆/,
        /看傻/, /千万不要/, /删前速看/, /全网最/, /史诗级/, /吊打/, /秒杀/, /惊呆/,
        /泪目/, /毁三观/, /避雷/, /这谁顶得住/, /这你受得了吗/, /谁能拒绝/, /谁懂啊/,
        /家人们/, /血压/, /炸了/, /疯了/, /绝了/, /yyds/, /救命/, /震碎三观/,
        /大开眼界/, /万万没想到/, /你敢信/, /破大防/, /蚌埠住了/, /无语死了/,
        /杀疯了/, /卷疯了/, /赢麻了/, /输麻了/, /神级/, /顶级/, /碾压/, /史上最强/,
        /全网第一/, /世界顶级/, /刷新认知/, /不敢相信/, /难以置信/, /突发/, /紧急/,
        /重磅/, /炸锅/, /沸腾/, /慌了/, /懵了/, /傻了/, /哭了/, /笑不活了/,
        /笑死人/, /大型社死/, /社会性死亡/, /离谱到家/, /天花板级/, /必看/, /必知/,
        /不看后悔/, /错过后悔/, /出大事了/, /轰动全国/, /99%的人不知道/,

        /少爷梦/, /不要笑/, /人类早期/, /珍贵影像/, /补档/, /防失联/,
        /某音/, /某手/, /纯爱战士/, /牛头人/, /传奇/, /注意看/,
        /这个男人叫小帅/, /这个女人叫小美/, /佛波勒/, /退退退/, /挖呀挖/,
        /听我说谢谢你/, /奥利给/, /双击666/, /老铁/, /集美/, /咱就是说/, /一整个/,
        /尊嘟假嘟/, /泰裤辣/, /耶斯莫拉/, /我太难了/, /emo/, /摆烂/, /躺平/,
        /打工人/, /搬砖/, /摸鱼/, /划水/, /没毛病/, /干就完了/,

        /脑残/, /智障/, /废物/, /垃圾/, /人渣/, /败类/, /杂种/, /狗东西/, /王八蛋/,
        /兔崽子/, /贱人/, /去死/, /该死/, /菜鸡/, /辣鸡/, /弱鸡/, /fw/, /nt/, /sb/,
        /屌丝/, /网暴/, /人肉搜索/,

        /免费送/, /点赞领/, /关注领/, /评论领/, /私信领/, /加微信/, /加v/, /vx/,
        /扣扣/, /qq/, /联系方式/, /私下/, /私聊/, /私我/, /加好友/, /扫码/, /二维码/,
        /小黄车/, /橱窗/, /下单/, /带货/, /直播带货/, /赚大钱/, /暴富/, /发财/,
        /兼职/, /日结/, /在家赚钱/, /月入过万/, /轻松赚钱/, /零成本/, /无门槛/,
        /创业/, /加盟/, /招代理/, /代理加盟/, /微商/, /刷单/, /跑分/, /赌博/, /博彩/, /彩票/,
        /赌球/, /下注/, /回本/, /上岸/, /网贷/, /贷款/, /高利贷/, /套路贷/,
        /校园贷/, /私下转账/, /线下交易/, /进群/,

        /算命/, /算卦/, /风水/, /占卜/, /八字/, /招财/, /旺运/, /辟邪/, /镇宅/,
        /转运/, /改运势/, /求姻缘/, /化解小人/, /逢凶化吉/, /根治/, /百分百见效/,
        /无效退款/, /终身保修/, /零风险/, /包治百病/,

        /血腥/, /暴力/, /打人/, /打架/, /自杀/, /自残/, /跳楼/, /割腕/, /上吊/,
        /毒品/, /吸毒/, /贩毒/, /枪支/, /管制刀具/, /炸药/,

        // ===== v3.8 扩充：搬运号 / 合集号模板 =====
        /ins海外/, /海外离大谱/, /海外大谱/, /离大谱/, /不打码/, /刷ins/, /海外译制/, /译制局/, /youtube/,
        /油管/, /每日挼图/, /每日吊图/, /吊图/, /挼图/, /奖励挑战/, /凌驾挑战/, /几倍速/, /每日挑战/,
        /每天挑战/, /歪果仁/, /不奖励自己挑战/, /奖励自己挑战/, /戒冲/, /小玩具/, /圣杯战争/, /杯子测评/, /郊狼/,
        /梦遗/, /正片合集/, /防伪豆/, /视频合集/, /下三路/, /舔耳/, /内搭/, /少妇/, /女陪/,
        /嫂子/, /すぱすぱ/, /セクシー/, /美谷朱音/, /轩子/,

        // ===== v3.8 扩充：短剧 / 爽文 =====
        /短剧/, /微短剧/, /超短剧/, /竖屏剧/, /小短剧/, /短剧解说/, /短剧推荐/, /短剧分享/, /短剧资源/,
        /短剧演员/, /一口气看完/, /\d+集全/, /全\d+集/, /大结局/, /抖音短剧/, /快手短剧/, /赘婿/, /上门女婿/,
        /战神归来/, /兵王/, /龙王/, /神医/, /神豪/, /霸总/, /豪门总裁/, /重生之/, /穿越之/,
        /开局就是/, /扮猪吃虎/, /打脸/, /退婚/, /隐世高手/, /签到/, /甜宠/, /虐恋/, /先婚后爱/,
        /契约婚姻/, /闪婚/, /隐婚/, /追妻火葬场/, /真假千金/, /替嫁/, /娇妻/, /白月光/, /马甲/,
        /离婚后/, /复婚/, /恶婆婆/, /婆媳大战/, /家族联姻/, /嫡女/, /庶女/, /世子/, /王爷/,
        /王妃/, /贵妃/, /宫斗/, /长公主/, /侯府/, /穿越成/,

        // ===== v3.8 扩充：擦边话术 =====
        /防止抑郁/, /看压抑/, /压抑了/, /不是普通观众/, /闺蜜都得散/, /这歌唱的很直白/, /这个赛道还是只有你/, /这赛道/, /只有你一个人/,
        /进来就别走/, /慎入/, /高能预警/, /建议反复观看/, /看到最后有惊喜/, /我不信你能坚持/, /坚持到第几秒/, /全程高能/, /无解说/,
        /纯享/, /谁顶得住/, /太顶了/, /顶不住/, /丝滑/, /炸裂/, /流鼻血/, /绷不住了/, /受不了/,

        // ===== v3.8 扩充：颜值 / 美女 =====
        /美女/, /大美女/, /小姐姐/, /小妹妹/, /妹子/, /萌妹/, /甜妹/, /辣妹/, /御姐/,
        /女神/, /女大学生/, /高校女神/, /校园女神/, /校花/, /班花/, /空姐/, /女主播/, /女网红/,
        /网红脸/, /颜值/, /高颜值/, /神仙颜值/, /清纯/, /初恋脸/, /初恋感/, /氛围感/, /元气少女/,
        /少女感/, /jk/, /jk制服/, /cosplay/, /漫展/, /女朋友视角/, /男朋友视角/, /老婆视角/, /第一视角/,

        // ===== v3.8 扩充：身材 / 穿着 =====
        /身材/, /好身材/, /身材管理/, /这身材/, /这腿/, /腿精/, /美腿/, /细腰/, /蚂蚁腰/,
        /小蛮腰/, /a4腰/, /马甲线/, /蜜桃臀/, /翘臀/, /锁骨/, /直角肩/, /天鹅颈/, /穿搭/,
        /ootd/, /每日穿搭/, /显身材/, /显腿长/, /紧身/, /包臀/, /短裙/, /超短裙/, /热裤/,
        /吊带/, /小吊带/, /抹胸/, /露肩/, /露背/, /一字肩/, /低胸/, /深v/, /浴巾/,
        /湿身/, /若隐若现/, /微胖/, /纯欲/, /又纯又欲/, /妩媚/, /勾人/,

        // ===== v3.8 扩充：场景诱导 =====
        /健身房日常/, /健身日常/, /瑜伽裤/, /宅舞/, /舞蹈区/, /钢管舞/, /拉丁舞/, /肚皮舞/, /啦啦操/,
        /课桌操/, /泳池/, /游泳池/, /泡温泉/, /澡堂/, /洗浴中心/, /车模/, /showgirl/, /走秀/,
        /时装秀/, /维密/, /写真/, /个人写真/, /旅拍/, /街拍/, /街头采访/, /随机采访/, /街头搭讪/,
        /搭讪/, /相亲/, /恋爱脑/, /前任/, /整容/, /医美/,

        // ===== v3.8 扩充：英文关键词 =====
        /hot girl/, /hotgirl/, /sexy/, /bikini/, /lingerie/, /try on haul/, /haul/, /grwm/, /tiktok/,
        /instagram/, /onlyfans/, /gym girl/, /fit girl/, /dance cover/, /fancam/, /直拍/,

        // ===== v3.8 新增：标题党 / 引流 / 迷信养生 / 低俗辱骂 =====
        /细思极恐/, /恐怖如斯/, /前方高能/, /非战斗人员/, /请勿模仿/, /答应我/, /建议收藏/, /一键三连/, /点赞投币/,
        /看到最后/, /不允许还有人/, /不会还有人/, /听我一句劝/, /血泪教训/, /挑战全网/, /全网呼叫/, /我不允许/, /都给我看/,
        /鸡你太美/, /小黑子/, /ikun/, /坤坤/, /恐龙抗狼/, /公主请/, /哈基米/, /曼波/, /已老实/,
        /偷感/, /班味/, /显眼包/, /发疯文学/, /废话文学/, /命运的齿轮/, /卡皮巴拉/, /栓q/, /我勒个豆/,
        /我勒个去/, /逆天/, /典中典/, /依托答辩/, /小卡拉米/, /老六/, /大冤种/, /嘴替/, /电子榨菜/,
        /吃瓜/, /黑料/, /爆料/, /白嫖/, /自取/, /看简介/, /见简介/, /置顶评论/, /评论区见/,
        /扣1/, /扣一/, /弹幕扣/, /不喜勿喷/, /胆小勿入/, /晚上勿看/, /大尺度/, /辣眼睛/, /娇喘/,
        /喘息声/, /足模/, /腿模/, /脚模/, /兔女郎/, /女仆装/, /workout girl/, /kpop dance/, /免费领/,
        /免费看/, /领取资料/, /评论区置顶/, /看我主页/, /戳主页/, /关注不迷路/, /点赞收藏/, /点赞关注/, /互粉/,
        /互赞/, /私信我/, /滴滴我/, /群号/, /评论区扣/, /评论区链接/, /链接在/, /领券/, /优惠券/,
        /内部券/, /隐藏券/, /薅羊毛/, /副业/, /搞钱/, /变现/, /涨粉/, /起号/, /割韭菜/,
        /认知觉醒/, /财商/, /睡后收入/, /被动收入/, /财务自由/, /无货源/, /一件代发/, /看视频赚钱/, /刷视频赚钱/,
        /走路赚钱/, /躺赚/, /精准引流/, /私域流量/, /获客/, /看相/, /手相/, /面相/, /解梦/,
        /周公解梦/, /测姻缘/, /塔罗/, /星盘/, /星座运势/, /开光/, /本命佛/, /犯太岁/, /化太岁/,
        /玄学/, /改命/, /排毒/, /宿便/, /祛湿/, /宫寒/, /肾虚/, /壮阳/, /偏方/,
        /秘方/, /祖传秘方/, /神药/, /三天见效/, /七天见效/, /暴瘦/, /月瘦/, /躺瘦/, /减肥药/,
        /代餐/, /酵素/, /左旋肉碱/, /抽脂/, /丰胸/, /隆胸/, /长高秘诀/, /近视恢复/, /视力恢复/,
        /傻逼/, /煞笔/, /傻b/, /cnm/, /nmsl/, /草泥马/, /卧槽/, /尼玛/, /特么/,
        /tmd/, /死妈/, /杂鱼/, /狗叫/, /滚蛋/,

        // ===== v3.9 扩充：每日大赛 / 不录挑战 / 压抑 TV 等擦边系列 =====
        /每日大赛/, /每日秒懂/, /秒懂大赛/, /不要秒懂/, /荒片/, /不录挑战/, /不录tv/, /压抑tv/, /压抑不录/,
        /忍不住录/, /不要冲挑战/, /不心动挑战/, /心动挑战/, /牛子/, /淫商/, /动停法/, /射精/,

        // ===== v3.9 扩充：成人 / 福利暗语 =====
        /小黄片/, /黄片/, /毛片/, /三级片/, /a片/, /女优/, /无码/, /无修/, /无删/,
        /未删减/, /里番/, /限制级/, /床戏/, /吻戏/, /激情戏/, /galgame/, /18\+/, /r18/,
        /18禁/, /成人视频/, /成人网站/, /色情/, /裸体/, /半裸/, /全裸/, /裸聊/, /裸舞/,
        /脱衣舞/, /艳舞/, /约炮/, /一夜情/, /包养/, /援交/, /外围女/, /楼凤/, /招嫖/,
        /卖淫/, /嫖娼/, /porn/, /pornhub/, /xvideos/, /hentai/, /nsfw/, /电报群/, /bdsm/,
        /fetish/, /ai换脸/, /一键脱衣/, /ai脱衣/, /deepfake/,

        // ===== v3.9 扩充：身材 / 穿着 / 姿势补充 =====
        /露腰/, /露脐/, /高开叉/, /开叉裙/, /v领/, /过膝袜/, /连裤袜/, /吊带袜/, /渔网袜/,
        /绝对领域/, /胖次/, /丁字裤/, /底裤/, /内裤/, /胸贴/, /乳贴/, /乳沟/, /乳摇/,
        /一字马/, /柯基臀/, /熟女/, /人妻/, /辣妈/, /学生妹/, /团播/, /热舞/, /舞蹈生/,
        /舞蹈学院/, /舞蹈主播/, /女菩萨/, /电子女友/, /赛博女友/, /ai女友/, /女友视角/, /男友视角/, /死库水/,
        /泳衣/, /coser/, /私房照/, /写真集/, /搔首弄姿/, /勾引/, /偷拍/, /裙底/, /偷窥/,
        /丝足/, /袭胸/, /白幼瘦/, /尤物/, /爆乳/, /巨乳/, /美乳/, /奶子/, /下体/,
        /裸足/, /露胸/, /露臀/, /呻吟/,

        // ===== v3.9 扩充：短剧套路补充 =====
        /爽剧/, /偷听心声/, /带球跑/, /总裁夫人/, /夫人她/, /重生归来/, /闪婚后/, /隐婚后/, /豪门千金/,
        /真假少爷/, /替身新娘/, /契约甜妻/, /先孕后爱/, /一胎双宝/, /马甲掉了/, /追妻/, /虐渣/, /手撕绿茶/,
        /气死反派/,

        // ===== v3.9 扩充：引流 / 搭讪话术 =====
        /看主页/, /简介有/, /评论区有/, /点个关注/, /粉丝群/, /资源群/, /网盘群/, /撩妹/, /泡妞/,
        /把妹/, /情感导师/, /恋爱导师/, /捞女/, /拜金女/, /扶弟魔/,

        // ===== v3.9 扩充：低质憋笑挑战 =====
        /憋笑挑战/, /憋笑/, /不笑挑战/, /忍住不笑/, /看谁先笑/,

        // ===== v3.10 扩充：新番 / 番剧 / 动漫类无关推荐 =====
        /新番/, /番剧/, /番劇/, /追番/, /补番/, /補番/, /看番/, /月番/, /季番/, /完结番/, /本季番/, /当季番/, /泡面番/,
        /动漫/, /動漫/, /国漫/, /日漫/, /二次元/,

    ];

    // v3.11：强制黑名单——即使用户搜索词本身命中也不豁免；
    // 只匹配带「大型」前缀的玩梗纪录片和「纪录片/纪实 + 持续为你播出」播报模板，不匹配普通「纪录片」
    const ALWAYS_BLOCK_WORDS = [
        /大型(?:传奇|傳奇)?[纪紀][录錄]片/,
        /(?:纪录片|纪实).*持续为[你您]播[出报]/,
    ];

    const presets=[
        ['学术排版','latex','排版,论文,公式,数学,编译,宏包,编辑器,模板,教程,入门,教学,字体,代码,表格,参考文献,写作,课件,笔记,文档,安装,配置,学术,绘图,简历,环境搭建,如何使用,overleaf,typora,texlive,texstudio,xelatex,pdflatex,bibtex,tikz,beamer,markdown,obsidian,vscode,mathjax,typst,katex,miktex,latex2,latex3,tutorial,equation,typeset,thesis,math','乳胶,胶衣,胶服,紧身衣,皮物,皮套,皮衣,丝袜,修女,橡胶,zentai,rubber,fetish,cosplay,gtnh,格雷科技,多方块'],
        ['编程开发','python,java,rust','编程,开发,教程,入门,代码,实战,算法,项目,程序','游戏实况,动物世界'],
        ['AI 与机器学习','ai,机器学习,深度学习','模型,训练,推理,算法,论文,教程,神经网络,机器学习,深度学习','带货,变现'],
        ['游戏攻略','我的世界,minecraft','教程,攻略,技巧,入门,速通,打法','混剪,实况']
    ].map(([name,query,include,exclude])=>({name,query,include,exclude,enabled:false}));
    const speeds={slow:2400,normal:1500,fast:1000};
    const defaults={mode:'exact',auto:true,legacy:false,marketing:false,words:'',authors:'',aliases:'',scenes:presets,speed:'normal',minimum:24,margin:900,retries:1,cache:120,restore:true};
    function validate(x){
        if(!x||typeof x!=='object'||Array.isArray(x))throw Error('配置格式错误');
        const out={};
        for(const [k,v] of Object.entries(defaults)){
            if(!Object.hasOwn(x,k)||typeof x[k]!==typeof v||typeof v==='string'&&x[k].length>12000)throw Error('配置项错误：'+k);
            out[k]=x[k];
        }
        if(!Object.hasOwn(speeds,out.speed)||!['exact','strong','weak','black'].includes(out.mode))throw Error('模式或速度不正确');
        for(const [k,min,max] of [['minimum',0,120],['margin',0,4000],['retries',0,3],['cache',36,360]]){
            if(!Number.isInteger(out[k])||out[k]<min||out[k]>max)throw Error(k+' 超出范围');
        }
        if(!Array.isArray(out.scenes)||out.scenes.length>30)throw Error('场景最多 30 组');
        out.scenes=out.scenes.map(r=>{
            if(!r||typeof r.enabled!=='boolean'||['name','query','include','exclude'].some(k=>typeof r[k]!=='string'||r[k].length>1024)||!r.name.trim()||!r.query.trim())throw Error('请填写场景名称和搜索词（每项最多 1024 字符）');
            const {enabled,name,query,include,exclude}=r;return {enabled,name,query,include,exclude};
        });
        return out;
    }
    function readSettings(){
        const old=GM_getValue('settings',{})||{};
        if(!old.scenes&&old.tex===true)presets[0].enabled=true;
        try{return validate({...defaults,...old})}catch{return validate(defaults)}
    }
    const opt=readSettings();
    const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\ufeff]/g,'').trim();
    const flat = s => norm(s).replace(/[\s·._‐‑–—-]+/g,'');
    const lines = s => s.split(/[,，\n]/).map(norm).filter(Boolean);
    const junk = /私信领取|扫码进群|点击橱窗|加微领取|评论区领资料|点赞领取|删前速看|不看后悔|懂的都懂|每日大赛|福利姬|擦边球/;
    const aliases = [['latex','overleaf','texlive','texstudio','xelatex','pdflatex','bibtex','tikz','beamer'],['minecraft','我的世界'],['python','python3'],['vscode','visualstudiocode'],['人工智能','ai'],['深度学习','deeplearning']];
    function matches(query) {
        const q=flat(query)||norm(query), parts=norm(query).split(/\s+/).map(flat).filter(Boolean);
        const groups=opt.aliases.split('\n').map(line=>lines(line).map(flat).filter(Boolean));
        const related=[...aliases,...groups].filter(group=>group.includes(q)).flat();
        const bans=lines(opt.words), authors=new Set(lines(opt.authors));
        const rules=opt.scenes.filter(r=>r.enabled&&lines(r.query).map(flat).includes(q)).map(r=>({yes:lines(r.include).map(flat).filter(Boolean),no:lines(r.exclude).map(flat).filter(Boolean)}));
        const contains=(s,k)=>/^[a-z0-9]{1,3}$/.test(k) ? new RegExp(`(^|[^a-z0-9])${k}($|[^a-z0-9])`).test(s) : flat(s).includes(k);
        return ({title,author,ad})=>{
            const t=norm(title), a=norm(author), f=flat(t);
            if(ad || !t || authors.has(a) || bans.some(w=>t.includes(w))) return false;
            if(opt.marketing && junk.test(t) && !junk.test(norm(query))) return false;
            if(opt.legacy && (ALWAYS_BLOCK_WORDS.some(r=>r.test(t)) || BLACKLIST_WORDS.some(r=>r.test(t)&&!r.test(norm(query))))) return false;
            if(opt.mode==='black') return true;
            if(rules.some(r=>r.no.some(w=>f.includes(w))||(r.yes.length&&!r.yes.some(w=>f.includes(w)))))return false;
            if(!flat(query))return t.includes(norm(query));
            if(opt.mode==='exact') return contains(t,q);
            if(parts.every(k=>contains(t,k))) return true;
            return opt.mode==='weak' && (related.some(k=>contains(t,k)) || a===norm(query));
        };
    }
    const style=document.createElement('style');
    style.textContent=`[data-bsp-hide]{display:none!important} [data-bsp-extra] .bili-watch-later,[data-bsp-extra] .bili-video-card__mask{display:none!important}
    .bsp-controls{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 0 18px;font:14px/1.5 system-ui;color:inherit}
    .bsp-controls :is(button,select),#bsp-options button{cursor:pointer;color:inherit;background:rgba(143,125,225,.12);border:1px solid #9385cf66;padding:6px 12px;border-radius:7px;font:inherit}
    .bsp-controls option{background:Canvas;color:CanvasText}.bsp-controls button:disabled{opacity:.7;cursor:default}
    #bsp-options{margin:auto;position:fixed;inset:0;max-height:85vh;overflow:auto;width:min(510px,88vw);padding:22px;border:1px solid #9487cc66;border-radius:14px;background:Canvas;color:CanvasText;color-scheme:light dark;font:14px/1.6 system-ui}
    #bsp-options details{border-top:1px solid #8884;padding:10px 0}#bsp-options summary{cursor:pointer;font-weight:bold}#bsp-options fieldset{margin:8px 0;border:1px solid #8885}#bsp-options input:not([type=checkbox]),#bsp-options select{padding:5px;max-width:100%;border:1px solid #8886;border-radius:4px}#bsp-options footer{position:sticky;bottom:-22px;background:Canvas;padding:10px 0}#bsp-options output{display:block;color:#cc6340}
    #bsp-options::backdrop{background:#0007}#bsp-options label{display:block;margin:10px 0}#bsp-options textarea{box-sizing:border-box;width:100%;padding:6px;background:Canvas;color:CanvasText;border:1px solid #9998;border-radius:6px}`;
    document.head.append(style);
    const dialog=document.createElement('dialog'); dialog.id='bsp-options';
    dialog.innerHTML=`<form><strong>BiliSift · 过滤设置</strong>
    <details open><summary>屏蔽与别名</summary>
    <label><input type="checkbox" name="marketing"> 过滤营销话术</label>
    <label><input type="checkbox" name="legacy"> 使用原版标题词库（范围较宽，可能误伤）</label>
    <label>屏蔽标题词（每行一个）<textarea maxlength="12000" name="words" rows="2"></textarea></label>
    <label>屏蔽 UP 主（完整昵称）<textarea maxlength="12000" name="authors" rows="2"></textarea></label>
    <label>弱关联别名（每行一组，逗号分隔）<textarea maxlength="12000" name="aliases" rows="2"></textarea></label></details>
    <details><summary>场景规则</summary>搜索词整组命中时生效。多词用逗号分隔；仅黑名单模式跳过场景。
    <div id="scenes"></div><button type="button" id="add">新增场景</button></details>
    <details><summary>连续下滑与性能</summary>
    <label>最短间隔 <select name="speed"><option value="slow">保守 · 2.4 秒</option><option value="normal">标准 · 1.5 秒</option><option value="fast">快速 · 1 秒</option></select></label>
    <label>最少保留 <input type="number" required name="minimum" min="0" max="120"> 条</label>
    <label>提前加载 <input type="number" required name="margin" min="0" max="4000"> px</label>
    <label>失败重试 <input type="number" required name="retries" min="0" max="3"> 次</label>
    <label>追加卡片缓存目标 <input type="number" required name="cache" min="36" max="360"> 张（可见区域优先）</label>
    <label><input type="checkbox" name="restore"> 同页切回搜索时恢复位置</label></details>
    <details><summary>配置备份</summary>包含自定义词和昵称，请勿公开上传。导入后点击保存生效。
    <p><button type="button" id="export">导出 JSON</button> <input type="file" accept=".json" id="import"></p></details>
    <footer><output></output><button value="save">保存并重新筛选</button> <button type="button" value="cancel">取消</button></footer></form>`;
    document.body.append(dialog);
    const form=dialog.querySelector('form'),fields=[...form.querySelectorAll('[name]')],box=form.querySelector('#scenes'),note=form.querySelector('output');
    let draft;
    function scene(r){
        const node=document.createElement('fieldset');
        node.innerHTML='<label><input type="checkbox"> 启用</label><label>名称 <input></label><label>搜索词 <input></label><label>标题至少含其一（可空）<textarea rows="2"></textarea></label><label>排除任意词<textarea rows="2"></textarea></label><button type="button">删除场景</button>';
        const keys=['enabled','name','query','include','exclude'];
        node.querySelectorAll('input,textarea').forEach((el,i)=>{const prop=i?'value':'checked';el[prop]=r[keys[i]];el.oninput=()=>r[keys[i]]=el[prop]});
        node.querySelector('button').onclick=()=>{draft.scenes.splice(draft.scenes.indexOf(r),1);node.remove()};box.append(node);
    }
    function fill(value){
        draft=validate(value);box.replaceChildren();draft.scenes.forEach(scene);
        for(const el of fields)el[el.type==='checkbox'?'checked':'value']=draft[el.name];
        note.textContent='';
    }
    function collect(){
        for(const el of fields)draft[el.name]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value;
        return validate(draft);
    }
    form.querySelector('#add').onclick=()=>{
        if(draft.scenes.length>=30){note.textContent='最多 30 组';return}
        const r={name:'',query:'',include:'',exclude:'',enabled:true};draft.scenes.push(r);scene(r);
    };
    form.querySelector('#export').onclick=()=>{
        try{
            const a=document.createElement('a');a.download='BiliSift-settings.json';
            a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,settings:collect()},null,2)],{type:'application/json'}));
            a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
        }catch(e){note.textContent=e.message}
    };
    form.querySelector('#import').onchange=async e=>{
        const file=e.target.files[0];e.target.value='';if(!file)return;
        try{
            if(file.size>1048576)throw Error('文件超过 1 MB');
            const data=JSON.parse(await file.text());if(data?.version!==1)throw Error('不支持的配置版本');
            fill(data.settings);note.textContent='已读入配置，保存后生效';
        }catch(err){note.textContent='导入失败：'+err.message}
    };
    form.querySelector('[value=cancel]').onclick=()=>dialog.close();
    function settings(){fill(opt);dialog.showModal()}
    form.onsubmit=e=>{
        e.preventDefault();
        try{
            Object.assign(opt,collect());dialog.close();if(!opt.restore){positions.clear();if(state)state.restoreY=null}
            if(state){state.bar.querySelector('select').value=opt.mode;state.bar.querySelector('input').checked=opt.auto}
            update();
        }catch(err){note.textContent=err.message}
    };
    GM_registerMenuCommand('搜索纯净版 · 过滤设置',settings);
    let state, lastLoad=0;
    function route(url=new URL(location.href)){
        const p=new URLSearchParams(url.search);
        for(const k of [...p.keys()])if(/^(vt|from|search_source|spm_id_from|spm_id|source|o|session_id|utm_.*)$/.test(k))p.delete(k);
        if(p.get('page')==='1')p.delete('page');
        p.sort();return url.pathname+'?'+p;
    }
    function cards(list){
        const native=[];
        for(let el=list.firstElementChild;el;el=el.nextElementSibling){
            if(el.hasAttribute('data-bsp-extra'))continue;
            if(el.querySelector('.bili-video-card'))native.push(el);
        }
        return native;
    }
    const currentPage=d=>Number(d.querySelector('.vui_pagenation [aria-current="page"],.vui_pagenation .vui_button--active')?.textContent)||0;
    const nextBtn=d=>d.querySelector('.vui_pagenation [aria-label="下一页"]');
    const disabled=b=>!b||b.disabled||b.getAttribute('aria-disabled')==='true'||b.className.includes('disabled');
    function read(el){
        const h=el.querySelector('.bili-video-card__info--tit,h3,a[title]');
        const link=el.querySelector('a[href*="/video/"],a[href*="/cheese/"],a[href*="/bangumi/play/"]');
        const title=h?.getAttribute('title')||h?.textContent?.trim();
        const author=el.querySelector('.bili-video-card__info--author,.bili-video-card__author')?.textContent?.trim();
        const id=link?.pathname.replace(/\/$/,'') || `${title}/${author}`;
        const ad=!!el.querySelector('.bili-video-card__info--ad,.ad-report,.bili-video-card__ad,[data-ad-id]') || !link;
        return {el,id,title,author,ad};
    }
    function snapshot(d){
        const list=d.querySelector('.video-list.row,.video-list'); if(!list) return;
        const rows=cards(list).map(read); if(!rows.length||rows.some(r=>!r.title)) return;
        return {list,rows,key:rows.map(r=>r.id).join('|'),page:currentPage(d)||1};
    }
    function copy(el){
        const node=document.importNode(el,true);node.setAttribute('data-bsp-extra','');
        for(const cls of [...node.classList]) if(cls.startsWith('to_hide_'))node.classList.remove(cls);
        node.querySelectorAll('script,iframe,object,embed,style,.bili-watch-later,.bili-video-card__mask').forEach(e=>e.remove());
        for(const e of [node,...node.querySelectorAll('*')]) for(const attr of e.getAttributeNames()) if(/^on|^id$/i.test(attr))e.removeAttribute(attr);
        for(const a of node.querySelectorAll('a')){a.target='_blank';a.rel='noopener'}
        for(const img of node.querySelectorAll('img')){img.loading='lazy';if(img.dataset.src)img.src=img.dataset.src}
        return node;
    }
    // Retain a lightweight grid cell and inert markup, not an entire live card tree.
    const positions=new Map();
    function virtualize(s){
        if(!s.list.isConnected)return;
        let budget=opt.cache;
        if(!s.rowHeight)s.rowHeight=s.rows.find(r=>!r.el.hasAttribute('data-bsp-hide'))?.el.offsetHeight;
        const candidates=[];
        for(const r of s.items){
            if(!r.markup||r.el.hasAttribute('data-bsp-hide'))continue;
            const rect=r.el.getBoundingClientRect();
            const distance=Math.max(0,-rect.bottom,rect.top-innerHeight);
            if(distance===0)budget--;
            candidates.push({r,distance,height:rect.height});
        }
        candidates.sort((a,b)=>a.distance-b.distance);
        for(const {r,distance,height} of candidates){
            const el=r.el;
            const mount=!distance||budget>0||el.contains(document.activeElement);
            if(distance&&mount)budget--;
            if(mount){
                if(!el.firstElementChild){el.style.removeProperty('height');el.innerHTML=r.markup}
                else if(height&&!el.style.height)s.rowHeight=height;
            }else if(height||s.rowHeight){
                const size=(s.rowHeight||height)+'px';
                if(el.style.height!==size)el.style.height=size;
                if(el.firstElementChild)el.replaceChildren();
            }
        }
        if(s.restoreY!=null){
            const y=s.restoreY;
            if(document.documentElement.scrollHeight>=y+innerHeight||s.end){
                s.restoreY=null;window.scrollTo(0,y);s.y=scrollY;
            }
        }
    }
    let pending=false;
    function schedule(){
        if(pending)return;pending=true;
        requestAnimationFrame(()=>{pending=false;if(state)virtualize(state)});
    }
    window.addEventListener('scroll',()=>{
        if(state&&state.route===route()&&opt.restore&&state.restoreY==null)state.y=scrollY;
        schedule();
    },{passive:true});
    window.addEventListener('resize',schedule);
    for(const ev of ['wheel','touchstart','keydown'])window.addEventListener(ev,()=>{if(state)state.restoreY=null},{passive:true});
    function filterRows(s, rows){
        for(const r of rows){
            const keep=!r.duplicate&&s.test(r);
            r.el.toggleAttribute('data-bsp-hide',!keep);
            if(keep)s.count++;
            else if(r.markup){r.el.style.height=(s.rowHeight||220)+'px';r.el.replaceChildren()}
        }
    }
    function refilter(s){
        s.test=matches(s.query);s.count=0;filterRows(s,s.items);status(s);
    }
    function status(s){
        schedule();
        const info=`已保留 ${s.count} / ${s.items.length} · 读至第 ${s.page} 页`;
        if(s.info.textContent!==info)s.info.textContent=info;
        s.more.disabled=s.busy||s.end;
        s.more.textContent=s.error?`${s.error} · 点击重试`:s.end?'已到最后一页':s.busy?'正在读取下一页…':'加载下一页';
    }
    function update(){GM_setValue('settings',opt);if(state){refilter(state);moreIfNeeded()}}
    function dispose(){
        const s=state;if(!s)return;if(opt.restore&&s.y>0){positions.set(s.route,s.y);if(positions.size>8)positions.delete(positions.keys().next().value)}
        state=null;observer.disconnect();s.frame?.remove();s.bar.remove();s.foot.remove();
        for(const r of s.rows)r.el.removeAttribute('data-bsp-hide');
        s.pager?.removeAttribute('data-bsp-hide');
        for(const r of s.items)if(r.el.hasAttribute('data-bsp-extra'))r.el.remove();else r.el.removeAttribute('data-bsp-hide');
    }
    function start(snap,url){
        const {list,page,rows}=snap, pager=document.querySelector('.vui_pagenation');
        const bar=document.createElement('div'),foot=document.createElement('div');bar.className=foot.className='bsp-controls';foot.style.justifyContent='center';
        bar.innerHTML=`<strong>搜索净化</strong><select aria-label="过滤模式"><option value="exact">精准 · 标题整词</option><option value="strong">强关联 · 标题全部词</option><option value="weak">弱关联 · 含别名与作者</option><option value="black">仅黑名单</option></select><label><input type="checkbox"> 连续下滑</label><button type="button">过滤设置</button><span></span>`;
        foot.innerHTML='<button type="button"></button><button type="button">恢复原分页</button>';
        const select=bar.querySelector('select'),auto=bar.querySelector('input');select.value=opt.mode;auto.checked=opt.auto;
        select.onchange=()=>{opt.mode=select.value;update()}; auto.onchange=()=>{opt.auto=auto.checked;GM_setValue('settings',opt);moreIfNeeded()};bar.querySelector('button').onclick=settings;
        const step=rows.filter(r=>getComputedStyle(r.el).display!=='none').length||rows.length;
        const s=state={...snap,query:url.searchParams.get('keyword'),href:location.href,route:route(url),restoreY:opt.restore?positions.get(route(url)):null,attempt:0,items:[],seen:new Set(),step,pager,bar,foot,info:bar.lastChild,more:foot.firstChild,end:disabled(nextBtn(document)),startPage:page,offset:Number(url.searchParams.get('o')||((page-1)*step))};
        list.before(bar);list.after(foot);pager?.setAttribute('data-bsp-hide','');
        s.more.onclick=()=>{s.error='';s.attempt=0;load(s)};
        foot.lastChild.onclick=()=>{paused=s.route;dispose()};
        s.test=matches(s.query);bindNative(s,snap);

    }
    // Use one same-origin, full-width search page. Let the site handle its own paging and filters.
    const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    async function load(s,automatic=false){
        if(state!==s||s.busy||s.end)return;
        s.busy=true;status(s);
        try{
            await sleep(Math.max(0,lastLoad+speeds[opt.speed]-Date.now()));if(state!==s||s.route!==route())return;
            if(automatic&&(!opt.auto||document.hidden||(s.restoreY==null&&s.count>=opt.minimum&&s.foot.getBoundingClientRect().top>=innerHeight+opt.margin)))return;
            lastLoad=Date.now();const target=s.page+1;
            if(!s.frame){
                const u=new URL(s.href);u.searchParams.set('page',target);u.searchParams.set('o',s.offset+(target-s.startPage)*s.step);
                const f=s.frame=document.createElement('iframe');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.inert=true;
                f.style.cssText=`position:fixed;left:-200vw;top:0;width:${innerWidth}px;height:${innerHeight}px;opacity:0;pointer-events:none;border:none`;
                f.src=u.href;document.body.append(f);
            }else{
                const btn=nextBtn(s.frame.contentDocument);if(disabled(btn))throw Error('翻页暂不可用');btn.click();
            }
            const until=Date.now()+22000;let previous='',stable=0;
            while(Date.now()<until){
                await sleep(100);if(state!==s||route()!==s.route)return;
                const d=s.frame.contentDocument;if(!d)throw Error('无法读取搜索页');
                const snap=snapshot(d);
                if(!snap||snap.page!==target||snap.key===s.key||snap.key===s.lastKey)continue;
                if(snap.key!==previous){previous=snap.key;stable=Date.now();continue}
                if(Date.now()-stable<100)continue;
                const frag=document.createDocumentFragment(),added=[];
                for(const row of snap.rows){
                    if(getComputedStyleInFrame(row.el)==='none'||s.seen.has(row.id))continue;
                    const el=copy(row.el),markup=el.innerHTML;el.replaceChildren();
                    el.style.height=(s.rowHeight||220)+'px';
                    frag.append(el);added.push({...row,el,markup});s.seen.add(row.id);
                }
                s.attempt=0;filterRows(s,added);s.items.push(...added);s.list.append(frag);s.page=target;s.lastKey=snap.key;s.end=disabled(nextBtn(d));
                if(s.end){s.frame.remove();s.frame=null}return;
            }
            throw Error('未读取到新结果');
         }catch(e){
            s.frame?.remove();s.frame=null;
            if(s.attempt<opt.retries&&state===s&&(!automatic||opt.auto)){
                s.attempt++;s.more.textContent='稍后重试 '+s.attempt+'/'+opt.retries;
                await sleep(2000*2**(s.attempt-1));
                if(state===s&&s.route===route()&&!document.hidden&&(!automatic||opt.auto)){
                    s.busy=false;return await load(s,automatic);
                }
            }
            s.error=e.message||'加载失败';
        }
        finally{if(state===s){s.busy=false;status(s);moreIfNeeded()}}
    }
    function getComputedStyleInFrame(el){return el.ownerDocument.defaultView.getComputedStyle(el).display}
    // Reconnect only the native page after Vue replaces its nodes. Keep all fetched pages.
    function bindNative(s,snap){
        observer.disconnect();
        const extras=s.items.filter(r=>r.el.hasAttribute('data-bsp-extra'));
        for(const r of s.rows)r.el.removeAttribute('data-bsp-hide');
        const {list,rows,key}=snap;
        for(const r of rows)r.el.removeAttribute('data-bsp-hide');
        const native=rows.filter(r=>getComputedStyle(r.el).display!=='none');
        const ids=new Set();
        for(const r of native){r.duplicate=ids.has(r.id);ids.add(r.id)}
        for(const r of rows)if(!native.includes(r))r.el.setAttribute('data-bsp-hide','');
        s.count=0;filterRows(s,native);
        for(const r of extras){
            const dup=ids.has(r.id);ids.add(r.id);
            if(dup!==!!r.duplicate){r.duplicate=dup;r.el.toggleAttribute('data-bsp-hide',dup||!s.test(r))}
            if(!r.el.hasAttribute('data-bsp-hide'))s.count++;
            if(r.el.parentNode!==list)list.append(r.el);
        }
        Object.assign(s,{list,rows,key,items:native.concat(extras),seen:ids});
        if(list.previousElementSibling!==s.bar)list.before(s.bar);
        if(list.nextElementSibling!==s.foot)list.after(s.foot);
        observer.observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['title','href'],characterData:true});
        status(s);
    }
    let paused='',dirty=false,timer;
    const observer=new MutationObserver(records=>{
        if(!state)return;
        for(const m of records){
            if(m.target===state.list){
                if(!m.removedNodes.length&&[...m.addedNodes].every(n=>n.hasAttribute?.('data-bsp-extra')))continue;
            }else{
                const el=m.target.nodeType===1?m.target:m.target.parentElement;
                if(!el||el.closest('[data-bsp-extra]'))continue;
                if(m.type!=='attributes'&&!el.closest('h3,.bili-video-card__info--author')&&![...m.addedNodes,...m.removedNodes].some(n=>n.matches?.('h3,a,.bili-video-card')||n.querySelector?.('h3,a')))continue;
            }
            dirty=true;clearTimeout(timer);timer=setTimeout(tick,55);break;
        }
    });
    function moreIfNeeded(){
        const s=state;
        if(!s||document.hidden||!opt.auto||s.error||s.busy||s.end||!s.foot.isConnected||s.route!==route())return;
        if(s.restoreY!=null||s.count<opt.minimum||s.foot.getBoundingClientRect().top<innerHeight+opt.margin)load(s,true);
    }
    function tick(){
        const url=new URL(location.href),id=route(url);
        if(paused&&paused!==id)paused='';
        if(paused||!/^\/(all|video)\/?$/.test(url.pathname)||!url.searchParams.get('keyword')?.trim()){dispose();return}
        if(state&&state.route!==id)dispose();
        const s=state;
        if(!s||dirty||!s.list.isConnected||!s.bar.isConnected||!s.foot.isConnected){
            const snap=snapshot(document);
            if(!snap||snap.page!==Number(url.searchParams.get('page')||1))return;
            dirty=false;
            if(!s)start(snap,url);
            else if(s.list!==snap.list||!s.bar.isConnected||!s.foot.isConnected||s.key!==snap.key||snap.rows.some((r,i)=>{
                const old=s.rows[i];return !old||r.el!==old.el||r.title!==old.title||r.author!==old.author||r.ad!==old.ad;
            })||s.items.some(r=>!r.el.isConnected))bindNative(s,snap);
        }
        const pager=document.querySelector('.vui_pagenation');
        if(pager&&state.pager!==pager){
            state.pager?.removeAttribute('data-bsp-hide');state.pager=pager;pager.setAttribute('data-bsp-hide','');
        }
        if(state.page===state.startPage&&pager&&!state.busy)state.end=disabled(nextBtn(document));
        if(state.more.disabled!==(state.busy||state.end))status(state);
        moreIfNeeded();
    }
    document.addEventListener('visibilitychange',tick);
    window.addEventListener('popstate',tick);
    setInterval(tick,250);tick();
})();
