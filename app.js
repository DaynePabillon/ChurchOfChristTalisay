/* ==========================================================================
   Church of Christ - Tabunoc, Talisay City, Cebu
   Interactivity & App Logic (Theme, Router, Media, Prayer, Calendar)
   ========================================================================== */

import { inject } from '@vercel/analytics';
inject();

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Supabase DB Client Connection
    // ----------------------------------------------------
    const supabaseUrl = 'https://mgjklveaqnbnxxalmeeo.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1namtsdmVhcW5ibnh4YWxtZWVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyNjY1MTQsImV4cCI6MjA5Njg0MjUxNH0.tPjC690v6Pd7afptRoodHZVIxldGh38q5E97t3SIrm4';
    const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

    // ----------------------------------------------------
    // 1. Core State & Data
    // ----------------------------------------------------
    
    // Core App State
    const state = {
        theme: localStorage.getItem('church-theme') || 'light',
        activeSection: 'home',
        playingSermon: null,
        isPlaying: false,
        playbackProgress: 35, // Initial mockup %
        playbackInterval: null,
        calendarDate: new Date(),
        selectedCalendarDay: new Date().getDate(),
        mapInstance: null,
        sectionNodes: {}
    };

    // Sermon Repository - Loaded dynamically from Supabase database
    let localSermons = [];

    // Church Events Database - Loaded dynamically from Supabase database
    let localEvents = [];

    // Gallery Images Data Catalog
    const galleryImages = [
    {
        "src": "Pictures/22nd Anniversary.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Banner",
        "caption": "22nd Anniversary Celebration assembly banner"
    },
    {
        "src": "Pictures/01fb8a7d-8196-46b6-a8c0-4d4a30097ca2.jpg",
        "category": "anniversary",
        "title": "Anniversary Praises",
        "caption": "Singing in unison during the 22nd anniversary service"
    },
    {
        "src": "Pictures/15215acb-4e11-4be3-a12e-b666b255f804.jpg",
        "category": "anniversary",
        "title": "Anniversary Assembly Hall",
        "caption": "Gathered together in the main hall for the anniversary service"
    },
    {
        "src": "Pictures/15dc946d-3b20-4d1f-8913-a093ac065172.jpg",
        "category": "anniversary",
        "title": "Anniversary Commemorative Photo",
        "caption": "Full congregation portrait commemorating the 22nd anniversary"
    },
    {
        "src": "Pictures/19ec4acb-1d9b-48bf-861c-bee16ab353cb.jpg",
        "category": "anniversary",
        "title": "Anniversary Preaching",
        "caption": "Preaching and scripture teaching during the anniversary service"
    },
    {
        "src": "Pictures/1cc27609-8537-4e55-a7e5-6cb3641603af.jpg",
        "category": "anniversary",
        "title": "Anniversary Opening Prayer",
        "caption": "Standing together in prayer to open the 22nd anniversary services"
    },
    {
        "src": "Pictures/24bf97ff-bfe4-43f9-8b9c-b2fadbeebb1e.jpg",
        "category": "anniversary",
        "title": "Anniversary Fellowship Lunch",
        "caption": "Enjoying potluck lunch fellowship prepared by the congregation"
    },
    {
        "src": "Pictures/2c9080bc-8e06-4af6-b42f-232d546226c2.jpg",
        "category": "anniversary",
        "title": "Anniversary Closing Prayers",
        "caption": "Closing prayers led by the brothers for spiritual strength"
    },
    {
        "src": "Pictures/41a79cd4-cac4-463f-91b0-b3a399d4df62.jpg",
        "category": "anniversary",
        "title": "Anniversary Lord's Supper",
        "caption": "Partaking of the Lord's Supper during the anniversary service"
    },
    {
        "src": "Pictures/434584e6-d60a-4130-b8c6-451ecf18a3d9.jpg",
        "category": "anniversary",
        "title": "Anniversary A cappella Singing",
        "caption": "Unaccompanied a cappella praises during the anniversary"
    },
    {
        "src": "Pictures/44e0d225-5208-493a-b057-1e332fe621db.jpg",
        "category": "anniversary",
        "title": "Anniversary Worship Assembly",
        "caption": "Sisters and brothers listening to scripture lessons"
    },
    {
        "src": "Pictures/4ad5d789-9a45-4608-bd61-474e0aa05d1e.jpg",
        "category": "anniversary",
        "title": "Anniversary Class Discussion",
        "caption": "Scriptural class discussion during the anniversary services"
    },
    {
        "src": "Pictures/6870cc1d-21a8-4662-8657-8b9bd00a2f87.jpg",
        "category": "anniversary",
        "title": "Anniversary Group Portrait",
        "caption": "A joyful commemorative group portrait of the congregation"
    },
    {
        "src": "Pictures/715382c2-0c6c-4c91-9ab2-bf592235f200.jpg",
        "category": "anniversary",
        "title": "Anniversary Congregation",
        "caption": "Brothers and sisters gathered for the 22nd anniversary celebration"
    },
    {
        "src": "Pictures/95308dc1-7309-4a92-b5f9-b94f77b87912.jpg",
        "category": "anniversary",
        "title": "Anniversary Joyful Gathering",
        "caption": "Gathered together in love and fellowship to praise God"
    },
    {
        "src": "Pictures/b20d2b52-b574-4015-ae8a-07a7885c89b3.jpg",
        "category": "anniversary",
        "title": "Anniversary Post-Assembly Fellowship",
        "caption": "Encouraging conversation following the anniversary service"
    },
    {
        "src": "Pictures/bf4e5292-29e2-4e09-9cb1-5cfb1fc8cb55.jpg",
        "category": "anniversary",
        "title": "Anniversary Fellowship",
        "caption": "Enjoying scripture discussion and fellowship during the celebration"
    },
    {
        "src": "Pictures/bfcf4914-c18a-4513-99d8-85119b1d4cfb.jpg",
        "category": "anniversary",
        "title": "Anniversary Gathering",
        "caption": "A scriptural assembly and fellowship during the 22nd anniversary"
    },
    {
        "src": "Pictures/c388fedd-3974-4009-945c-01aafd17332c.jpg",
        "category": "anniversary",
        "title": "Anniversary Assembly Class",
        "caption": "Listening to scripture lessons during the anniversary"
    },
    {
        "src": "Pictures/d9042ff3-e562-44ba-8cec-1bd78e7e550b.jpg",
        "category": "anniversary",
        "title": "Anniversary Service Assembly",
        "caption": "Worshipping in spirit and in truth during the anniversary"
    },
    {
        "src": "Pictures/e2fb9c71-6a53-4ce4-afcf-b3997f96ce28.jpg",
        "category": "anniversary",
        "title": "Anniversary Assembly Service",
        "caption": "Brothers leading the congregation in singing praises"
    },
    {
        "src": "Pictures/f333687c-4681-4ca3-89df-0b8ee32e804f.jpg",
        "category": "anniversary",
        "title": "Anniversary Study Class",
        "caption": "Bible study classes during the 22nd anniversary celebration"
    },
    {
        "src": "Pictures/f6dd3b64-9036-402e-9733-d50fbf300be4.jpg",
        "category": "anniversary",
        "title": "Anniversary Commemoration Gathering",
        "caption": "Brothers and sisters gathered for scriptural study and worship"
    },
    {
        "src": "Pictures/fcb8e2b9-c509-48bc-b310-85a1140b7ae7.jpg",
        "category": "anniversary",
        "title": "Anniversary Devotional Gathering",
        "caption": "Devotional study and prayers during the anniversary"
    },
    {
        "src": "Fellowship Pictures/486521656_1124425156390225_6943234737693547547_n (1).jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/486521656_1124425156390225_6943234737693547547_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/486606155_1124425066390234_4015736011654900228_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/486728665_1124424993056908_195588147117426110_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/486769315_1124424866390254_6588533240973261565_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/486848280_1124424863056921_5646991189278838445_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/487428660_1124425113056896_45238580700945103_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/504294038_9642256375902577_6599574957454088776_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/508995690_1194213222744751_6987963146515942395_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/766207806_4617345168479459_2166461959489880944_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/766799298_4617345118479464_4754269682443206817_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/768713369_4617345215146121_2627412302397467989_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/768963549_4617345251812784_972812270098298812_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/769168397_4617345128479463_6171548677668391470_n.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/8bf58205-e364-41e9-b5b0-5a288b29e088 (1).jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/8bf58205-e364-41e9-b5b0-5a288b29e088.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/9cf7af9c-199b-4939-9563-a36bd617bd2c.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/cabbd036-e1f9-480b-aeaa-071f25f33368.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Fellowship Pictures/ec9a67ef-9636-4f44-bff2-047cb95f1e9b.jpg",
        "category": "fellowship",
        "title": "Fellowship & Assembly",
        "caption": "Congregation worship and fellowship assembly"
    },
    {
        "src": "Kids Ministry/486609876_1126375389528535_6375921289562723703_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487092838_1126375309528543_681822425929975777_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487313948_1126375232861884_4077514963108320990_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487386272_1126375082861899_9221492754989420895_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487389938_1126375262861881_1457117510498350829_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487423201_1126375122861895_6068956540688701513_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487449533_1126375126195228_4593309898154686602_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487513402_1126375329528541_6501831727980901409_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Kids Ministry/487779856_1126375429528531_4674205866508572939_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures in Sunday Bible classes"
    },
    {
        "src": "Ladies Ministry/2014/504004929_9642256355902579_6509220143466919224_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504154503_9642256642569217_9087474639452331103_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504338011_9642256489235899_7159669082715246681_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504341974_9642256652569216_3482968451272409983_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504343272_9642256359235912_803534474621992964_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504354585_9642256519235896_6504518435790966054_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Ladies Ministry/2014/504533679_9642256329235915_1929292972246347894_n.jpg",
        "category": "ladies",
        "title": "Ladies Fellowship (2014)",
        "caption": "Sisters devotional and fellowship activities in 2014"
    },
    {
        "src": "Baptism Pictures/2025/487054533_1126748169491257_2863274189952356200_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/498636195_1167455285420545_7094091246173264577_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/498941938_1167454825420591_534989739554882025_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/499147492_1167455582087182_7483051728416922591_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/499493130_1167455208753886_2607892349489216425_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/500122706_1167455798753827_8498488185083495261_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/678343668_1461555876010483_9074106472357920702_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/679164431_1461556052677132_1248108258330600828_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/680068197_1461555839343820_8565063547980997022_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2025/680357278_1461555962677141_5473073879413915792_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2025)",
        "caption": "Rejoicing over a soul added to the body of Christ through baptism in 2025"
    },
    {
        "src": "Baptism Pictures/2026/486777215_1126748282824579_6083887416211082443_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/486914458_1126748212824586_1430945945699414411_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487050111_1126748219491252_2015561763453210761_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487179198_1126377339528340_3332757918643806626_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487394718_1126377649528309_244533770555395583_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487399765_1126747642824643_8860700399276339176_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487462748_1126748132824594_489663861798879724_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/487525921_1126377362861671_2546791177888402330_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/2026/498595700_1167455705420503_8141685733688553442_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony (2026)",
        "caption": "A soul obeying the gospel in scriptural baptism in 2026"
    },
    {
        "src": "Baptism Pictures/738625315_27413794491615213_4572714289855599901_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony",
        "caption": "Rejoicing over a soul obeying the gospel in scriptural baptism"
    },
    {
        "src": "Baptism Pictures/750033417_27576175978710396_5170188194166094150_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony",
        "caption": "Rejoicing over a soul obeying the gospel in scriptural baptism"
    },
    {
        "src": "Baptism Pictures/751339591_27576176992043628_4196012651820723021_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony",
        "caption": "Rejoicing over a soul obeying the gospel in scriptural baptism"
    },
    {
        "src": "Baptism Pictures/778735461_27991597840501539_3484249631149500614_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony",
        "caption": "Rejoicing over a soul obeying the gospel in scriptural baptism"
    },
    {
        "src": "Baptism Pictures/779357215_27991601223834534_1750292963734356924_n.jpg",
        "category": "baptism",
        "title": "Baptism Ceremony",
        "caption": "Rejoicing over a soul obeying the gospel in scriptural baptism"
    },
    {
        "src": "Pictures/769222596_122146624893086726_6877580523274504136_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Pictures/769222747_122146625031086726_5000540857821764067_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Pictures/769222778_122146624983086726_6889854131701866422_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Pictures/769318057_122146624851086726_1778142331131495531_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Pictures/772036667_27831396939859181_7898020912326660211_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Pictures/772408614_122146624935086726_3827002739477112286_n.jpg",
        "category": "anniversary",
        "title": "22nd Anniversary Celebration",
        "caption": "Celebrating 22 years of God's faithfulness at Talisay Church of Christ"
    },
    {
        "src": "Kids Ministry/689010519_26792598410370976_3895241018494433096_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/720570754_27243098948654251_1933214624734868005_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/723819915_27243098188654327_6552959193552009004_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/755736375_27706989158931892_1068675595554139171_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/761811375_27787602964203844_7179077677396811975_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/762629882_27787602484203892_4534253877189210137_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/762812769_27787603404203800_5539056785920748037_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/764006287_27787601967537277_1397690429848454693_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/805784299_28321268700837265_3242994173052403777_n.jpg",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/888088860_29009907561973372_2353310807964503378_n.avif",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Kids Ministry/888089861_29009907571973371_544918574714628296_n.avif",
        "category": "kids",
        "title": "Kids Ministry",
        "caption": "Children learning scriptures and activities in Kids Ministry"
    },
    {
        "src": "Ladies Ministry/671563746_26541803812117105_4717628569742190293_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/672179392_26541803105450509_7518141314144619023_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/673789693_26541802338783919_3544859538760431300_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/728555408_27309786055318873_3306033105005108993_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/750216795_27634683492829126_786633201425503642_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/750632687_27634683929495749_6434068739657907184_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/751339678_27567001029627891_5563306778437016133_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/751563260_27634682739495868_6000671420683202623_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/752620011_27634684346162374_4586170824367654425_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/787036589_28124338427196961_5855328553067536798_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/787368131_28124339760530161_5025267763960541811_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/788134429_28124342120529925_5505360910485770357_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/844024121_28719738174323647_8666315447988283879_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/850809004_28778673268430137_5532521521300978080_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/852160845_28778670921763705_2016147459333165515_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/854188325_28778670315097099_353829560186832708_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/854671910_28778666841764113_3861467659724082139_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/854880881_28778667791764018_8215078815492579803_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/916296361_29350382631259195_2891269461226142986_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/921470782_29350562984574493_8088440121743310939_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/928376495_29350383567925768_4081151108499314232_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/931093456_29350380974592694_4554649764311992132_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Ladies Ministry/939708708_29442265005404290_7622770170755702526_n.jpg",
        "category": "ladies",
        "title": "Ladies Ministry",
        "caption": "Sisters fellowship, devotional, and Ladies Ministry gathering"
    },
    {
        "src": "Bible study Pictures/618423802_25706113255686169_870438714173925336_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/624527104_25830011216629705_7453400486112540485_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/625405128_25830010033296490_733649774724997936_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/645373184_26080358958261595_5669655688874618577_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/651327353_26242648228699333_3199651032572121477_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/786827910_28146784004982921_5338752749264283142_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/788259310_28111164465211542_1885443164177049151_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/788764669_28146783518316303_1904147524977351100_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/792237219_28146782964983025_3821364456374725132_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/793317870_28214231354874334_6163848237893904188_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/794322779_28214229168207886_5217494834131786694_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/797997169_28241274448836691_5289660420635003496_n (1).jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/797997170_28241306858833450_2182844493530135901_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/798048351_28241276465503156_226503715980740988_n (1).jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/798084718_28241275305503272_338886313073574745_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/798930413_28241307422166727_6153924352006505671_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/807595607_28358170483813753_3449775722805423533_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/812167183_122149890627086726_8453780075635604909_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/812167184_122149890495086726_5321634340435293969_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/812345650_122149890447086726_3388448638705204207_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/812875813_122149890711086726_3797485067023480609_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/843845460_28633837716281762_3869189663273324813_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/860730951_29002280986099881_262624170816498653_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/862934835_28978661801764615_1260421746461327052_n.avif",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/871146941_28919050077756306_8932023120656527863_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/873560161_28978661201764675_4479832449245776158_n.avif",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/874126057_28978661765097952_8140784704532670637_n.avif",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/874776138_28919048241089823_5854934337215256556_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/877085471_28919054154422565_6601114308884312503_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/880186142_28927823133545667_5776599613264390678_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/884610076_28978661705097958_4643627987793721958_n.avif",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/886655219_28970773225917324_8520562761339001965_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/887061973_28970771579250822_8750123843423890066_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/887271196_28970769919250988_5365222570844505531_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/887514971_28970770785917568_993074366483412692_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/887715981_28992615517066428_1154141792007432509_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/888176946_28990284270632886_783866928166612930_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/888990372_28990283127299667_1058245932558499388_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/889329208_28990633710597942_4944721212581427165_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/890458329_28990297943964852_8807918438092821677_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/891566707_29002279716100008_1957210442291261730_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/897039644_122155548945086726_609469760795612930_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/898710998_29075354972125815_6526042413337063910_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/901055566_29075352658792713_7977813982174313840_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/901596840_29119460004381978_2916876731416804906_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/903190120_29118645031130142_6172274328093981646_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/903684433_29119460584381920_7640892479294226801_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Bible study Pictures/907878845_29118648091129836_1624246269558832395_n.jpg",
        "category": "outreach",
        "title": "Home Bible Study",
        "caption": "Congregation members and neighbors studying God's word together"
    },
    {
        "src": "Community Outreach/582274380_25104988362495849_2175230269340495442_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/583287138_25104982099163142_8514432006904935640_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/584012257_25104987602495925_7505640726991982977_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/584538476_25142520465409305_8894553084654765097_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/584745697_25142521062075912_7105580764584742786_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/585566812_25142526415408710_1580575589862771192_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/586263261_25142522512075767_2882850778538383994_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/586314765_25142510178743667_6422633268628047531_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/586528943_25142517715409580_1780408025158720918_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/586541831_25142519868742698_6283487695700624139_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/588393575_25142518422076176_5541311511461487058_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/887160898_29066927042938090_1011433298153309730_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/888506143_29066937632937031_8275500063083823520_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/890101639_29066931046271023_3282241842251058832_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/890612027_29066928369604624_7084629178148931189_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/891646700_29066927729604688_5384233893388864006_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/892986722_29066925822938212_8612400535442417421_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/893212091_29066935176270610_8083942577756593474_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/894034335_29066926462938148_1846099091033426740_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/894976639_29066933722937422_5776263573748185701_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Community Outreach/897179578_29066929679604493_6045583241667136924_n.jpg",
        "category": "community",
        "title": "Community Outreach & Relief",
        "caption": "Serving the local community through relief distribution and feeding outreach"
    },
    {
        "src": "Fellowship Pictures/642784009_949185477788249_561311127291902257_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/645008946_25989953913999285_1508822564791998711_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/652296617_26242704018693754_6033439281376417562_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/653706229_26184256744569000_9196605237378236690_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/653708388_26184257451235596_7883994214017047653_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/654196290_26242703358693820_3840851708916252164_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/709426669_27009947795333220_8075585840402569289_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/710264519_27052068024424012_5261480618233239287_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/723960981_27309789391985206_8197753922112784886_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/727288238_27309786771985468_5250896652981168481_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/727304254_27309787638652048_7203263855749097391_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/727312715_27309788375318641_6809096454328487357_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/738473025_27413795684948427_5552372820587167069_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/743763238_27500568389604489_5456729836612356053_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/744858405_27500569086271086_978479385511834880_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/745715012_27500567672937894_5753909601653323387_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/746129859_27500568789604449_7920096865996135065_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/747998305_27607805225516953_8372621819113774446_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/749286228_27576177858710208_2266027537902029155_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/749354503_27634684696162339_4273577790548663433_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/756525556_27706779958952812_2055270169433695987_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/769082930_27831397806525761_2264081383718380006_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/776291452_27922195700775087_5884646486395871816_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/785147192_28124341460529991_8970097939005661363_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/785465604_28124342903863180_8106969476829783463_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/788017421_28124343677196436_1362687765441553127_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/807385767_10175626355925716_5085589611431553857_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/807845026_28261373456857308_4443012921626448738_n (1).jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/807922086_10175626355610716_2857270294723992220_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/810053172_28358172960480172_3131235801291606496_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825266081_28459844573676861_4378760800417780744_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825266089_28485956857732299_4322980993584300049_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825266275_28459842250343760_9007480890401916395_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825266342_28459841633677155_6870746858404167684_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825292807_4671954419685200_1305241947935209555_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825292822_4671954663018509_5690577057990868217_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825329277_28509820081982125_8748704403179208670_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825329716_10165218992716392_1751413985546394531_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/825330024_10165218993331392_8758817348626977674_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/828282488_4671954476351861_3400156100975538418_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/845621529_28719738850990246_4275360548055798068_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/886677711_122155070127086726_569892385164589140_n.avif",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/893623471_122155548897086726_3125388443726552595_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/895089681_29019912657670047_7299555315715337184_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/895979587_29019926521001994_6739051893503343228_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/896005936_29027797560214890_2816643189284869170_n.avif",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898649898_29032430806418232_4723953858994832896_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898650046_29032402049754441_54171095749236536_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898650073_29032467453081234_180544426443897229_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898650143_29032464303081549_5960051097493291129_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898650217_29032416519752994_1531192601760779952_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898650865_29032481916413121_1483021689025877442_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898710972_29032408699753776_2606477260625238097_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898711112_29032454503082529_6575392301258456308_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/898711463_29032461699748476_6162944575352961670_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/899464216_29032472939747352_3540241165650081695_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/899627518_29032484536412859_1900144937543420395_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/923799217_29387432914251351_4761702430183808440_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/928262634_29387431674251475_7230647688230036474_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/929220219_29387429794251663_1859893294265246285_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/935739902_29297068763287767_4973187297174464947_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/939601700_29442266058737518_7561332393760085420_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/939637054_29442264582070999_6885428545211391725_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/939649915_29442265512070906_863648951875879178_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    },
    {
        "src": "Fellowship Pictures/939708349_29442267172070740_3646618645518642396_n.jpg",
        "category": "fellowship",
        "title": "Worship & Fellowship",
        "caption": "Congregation worship, teaching, and fellowship gathering"
    }
];

    // ----------------------------------------------------
    // 2. DOM Elements Selection
    // ----------------------------------------------------
    const elements = {
        themeToggle: document.querySelector('.theme-toggle-btn'),
        navLinks: document.querySelectorAll('.nav-link'),
        footerLinks: document.querySelectorAll('.footer-nav-link'),
        mobileNavToggle: document.querySelector('.mobile-nav-toggle'),
        navMenu: document.querySelector('.nav-menu'),
        sections: document.querySelectorAll('.section'),
        header: document.querySelector('.main-header'),
        
        // Sermon player elements
        sermonsGrid: document.querySelector('.sermons-grid'),
        filterButtons: document.querySelectorAll('.filter-btn'),
        currentPlayerTitle: document.querySelector('.current-sermon-title'),
        currentPlayerMeta: document.querySelector('.current-sermon-meta'),
        playerPlayBtn: document.querySelector('.player-btn-play'),
        timelineProgress: document.querySelector('.timeline-progress'),
        timelineBar: document.querySelector('.timeline-bar'),
        playbackTime: document.querySelector('.playback-time'),
        
        // Calendar Elements
        calendarMonthYear: document.querySelector('.calendar-month-year'),
        calendarDaysContainer: document.querySelector('.calendar-days-container'),
        eventsContainer: document.querySelector('.events-list-container'),
        
        // Prayer board elements
        
        // Contact form
    };

    // ----------------------------------------------------
    // 3. Theme Toggle Engine
    // ----------------------------------------------------
    const initTheme = () => {
        document.documentElement.setAttribute('data-theme', state.theme);
    };

    const toggleTheme = () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('church-theme', state.theme);
    };

    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', toggleTheme);
    }
    initTheme();

    // ----------------------------------------------------
    // 4. Header Scroll styling effect
    // ----------------------------------------------------
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            elements.header.classList.add('scrolled');
        } else {
            elements.header.classList.remove('scrolled');
        }
    });

    // ----------------------------------------------------
    // 5. Router / SPA Multi-Section Switching & Admin Lazy-Loading
    // ----------------------------------------------------
    const adminPanelHTML = `
        <div class="container">
            <div class="section-header">
                <h2>Admin Control Center</h2>
                <p>Secure portal to manage the congregation events calendar.</p>
            </div>

            <div class="card glass-panel" style="max-width: 900px; margin: 0 auto; padding: 40px; border-color: var(--border-color); box-shadow: var(--shadow-lg);">
                <!-- Admin Login View -->
                <div id="adminLoginView" style="text-align: center; max-width: 400px; margin: 0 auto;">
                    <h3 style="font-family: var(--font-heading); font-size: 1.6rem; color: var(--primary-color); margin-bottom: 8px;">Admin Authorization</h3>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 24px;">Please supply the security passcode to gain database dashboard access.</p>
                    
                    <div class="form-group" style="margin-bottom: 20px; text-align: left;">
                        <label for="adminPassword" style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 8px; color: var(--text-primary);">Enter Passcode</label>
                        <input type="password" id="adminPassword" class="form-input" placeholder="••••" style="text-align: center; font-size: 1.8rem; letter-spacing: 6px; padding: 10px 14px; width: 100%; border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                    <button type="button" id="btnSubmitAdminLogin" class="btn btn-primary" style="width: 100%; padding: 12px; font-weight: 700; font-size: 0.95rem;">Login to Dashboard</button>
                </div>

                <!-- Admin Dashboard View (Initially Hidden) -->
                <div id="adminDashboardView" style="display: none;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 16px; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
                        <div>
                            <h3 style="font-family: var(--font-heading); font-size: 1.6rem; color: var(--primary-color); margin: 0;">Tabunoc Congregation Administration</h3>
                            <p style="font-size: 0.8rem; color: var(--text-light); margin: 2px 0 0 0;">Connected Live to Supabase Cloud Database</p>
                        </div>
                        <button type="button" id="btnAdminLogout" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.85rem; border-color: var(--accent-red); color: var(--accent-red); font-weight: 600;">Logout Session</button>
                    </div>

                    <!-- Panel: Events Calendar Manager -->
                    <div id="adminCalendarPanel">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                            <!-- Add Event Form -->
                            <div class="card" style="padding: 20px; background: var(--bg-secondary); border-color: var(--border-color); height: fit-content;">
                                <h4 style="font-family: var(--font-body); font-weight: 700; font-size: 1.05rem; margin-bottom: 16px; color: var(--primary-color); border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">Add New Event</h4>
                                <form id="adminAddEventForm" novalidate style="display: flex; flex-direction: column; gap: 12px;">
                                    <div class="form-group">
                                        <label for="adminEventDay" style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 4px; color: var(--text-primary);">Day of Month * (1-31)</label>
                                        <input type="number" id="adminEventDay" min="1" max="31" class="form-input" required placeholder="e.g. 7" style="padding: 8px 12px; width: 100%; border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); background: var(--bg-primary); color: var(--text-primary);">
                                    </div>
                                    <div class="form-group">
                                        <label for="adminEventTime" style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 4px; color: var(--text-primary);">Time Range *</label>
                                        <input type="text" id="adminEventTime" class="form-input" required placeholder="e.g. 10:00 AM - 12:30 PM" style="padding: 8px 12px; width: 100%; border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); background: var(--bg-primary); color: var(--text-primary);">
                                    </div>
                                    <div class="form-group">
                                        <label for="adminEventTitle" style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 4px; color: var(--text-primary);">Event Title *</label>
                                        <input type="text" id="adminEventTitle" class="form-input" required placeholder="e.g. Sunday Worship Service" style="padding: 8px 12px; width: 100%; border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); background: var(--bg-primary); color: var(--text-primary);">
                                    </div>
                                    <div class="form-group">
                                        <label for="adminEventDesc" style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 4px; color: var(--text-primary);">Description *</label>
                                        <textarea id="adminEventDesc" rows="3" class="form-input" required placeholder="Describe the assembly event details..." style="padding: 8px 12px; width: 100%; border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); background: var(--bg-primary); color: var(--text-primary); font-family: inherit; resize: vertical;"></textarea>
                                    </div>
                                    <button type="submit" class="btn btn-primary" style="padding: 10px; font-weight: 700; font-size: 0.85rem; width: 100%;">Add Calendar Event</button>
                                </form>
                            </div>

                            <!-- Events Queue Column -->
                            <div class="card" style="padding: 20px; background: var(--bg-secondary); border-color: var(--border-color);">
                                <h4 style="font-family: var(--font-body); font-weight: 700; font-size: 1.05rem; margin-bottom: 16px; color: var(--primary-color); border-bottom: 1px solid var(--border-color); padding-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                                    <span>Manage Scheduled Events</span>
                                    <span id="adminEventsCount" style="background: var(--primary-color); color: white; font-size: 0.75rem; padding: 2px 8px; border-radius: 20px; font-weight: 700;">0</span>
                                </h4>
                                <div id="adminEventsQueue" style="display: flex; flex-direction: column; gap: 12px; max-height: 420px; overflow-y: auto; padding-right: 4px;">
                                    <!-- Populated dynamically by app.js -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const ensureAdminPanelLoaded = () => {
        let adminSec = document.getElementById('admin');
        if (!adminSec) {
            adminSec = document.createElement('section');
            adminSec.className = 'section hidden';
            adminSec.id = 'admin';
            adminSec.innerHTML = adminPanelHTML;
            
            const footer = document.querySelector('.main-footer');
            if (footer) {
                footer.parentNode.insertBefore(adminSec, footer);
            } else {
                document.body.appendChild(adminSec);
            }

            initAdminPanelListeners();
        }
    };

    const navigateTo = (sectionId) => {
        // Toggle mobile menu if open
        if (elements.navMenu.classList.contains('mobile-open')) {
            elements.navMenu.classList.remove('mobile-open');
        }

        // Lazy load admin section only if accessed
        if (sectionId === 'admin') {
            ensureAdminPanelLoaded();
            if (!state.sectionNodes['admin']) {
                state.sectionNodes['admin'] = document.getElementById('admin');
            }
        }

        const targetNode = state.sectionNodes[sectionId];
        if (!targetNode) return;

        // Detach current active section from the DOM
        const currentActiveNode = state.sectionNodes[state.activeSection];
        if (currentActiveNode && currentActiveNode !== targetNode) {
            currentActiveNode.remove();
        }

        // Re-attach target section node if not currently in the DOM
        if (!document.getElementById(sectionId)) {
            const footer = document.querySelector('.main-footer');
            if (footer) {
                footer.parentNode.insertBefore(targetNode, footer);
            } else {
                document.body.appendChild(targetNode);
            }
        }

        // Update list of sections dynamically
        elements.sections = document.querySelectorAll('.section');

        // Apply transition
        targetNode.classList.remove('hidden');
        targetNode.style.opacity = 0;
        setTimeout(() => {
            targetNode.style.opacity = 1;
        }, 50);

        // Update Nav Menu selections
        elements.navLinks.forEach(link => {
            if (link.getAttribute('data-section') === sectionId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Update state
        state.activeSection = sectionId;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Leaflet hidden element fix - trigger size recalculation when tab opens
        if (sectionId === 'contact') {
            setTimeout(() => {
                if (typeof L !== 'undefined') {
                    if (!state.mapInstance) {
                        initInteractiveMap();
                    } else {
                        state.mapInstance.invalidateSize();
                    }
                }
            }, 100);
        }
    };

    // Bind navigation click handlers
    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            navigateTo(section);
        });
    });

    elements.footerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            navigateTo(section);
        });
    });

    // Bind custom in-page action anchors (e.g. Hero buttons)
    document.querySelectorAll('.btn-nav-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const section = btn.getAttribute('data-section');
            navigateTo(section);
        });
    });

    // Mobile nav trigger toggle
    if (elements.mobileNavToggle) {
        elements.mobileNavToggle.addEventListener('click', () => {
            elements.navMenu.classList.toggle('mobile-open');
        });
    }

    // ----------------------------------------------------
    // 6. Sermon Media Hub controller
    // ----------------------------------------------------
    const loadSermon = (sermon) => {
        state.playingSermon = sermon;
        elements.currentPlayerTitle.textContent = sermon.title;
        elements.currentPlayerMeta.textContent = `${sermon.speaker} • ${sermon.date} • ${sermon.duration}`;
        
        // Reset player progress
        state.playbackProgress = 0;
        state.isPlaying = false;
        clearInterval(state.playbackInterval);
        elements.timelineProgress.style.width = '0%';
        elements.playbackTime.textContent = '00:00';
        
        const playIcon = elements.playerPlayBtn.querySelector('svg');
        playIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>'; // Set to play shape
    };

    const togglePlayback = () => {
        if (!state.playingSermon) {
            // Load first sermon if none loaded
            if (localSermons.length > 0) {
                loadSermon(localSermons[0]);
            }
        }

        const playIcon = elements.playerPlayBtn.querySelector('svg');

        if (state.isPlaying) {
            // Pause logic
            state.isPlaying = false;
            clearInterval(state.playbackInterval);
            playIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
        } else {
            // Play logic
            state.isPlaying = true;
            playIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'; // Pause bars
            
            state.playbackInterval = setInterval(() => {
                if (state.playbackProgress < 100) {
                    state.playbackProgress += 0.5;
                    elements.timelineProgress.style.width = `${state.playbackProgress}%`;
                    
                    // Update dynamic ticking timer
                    const totalSec = 2295; // 38m 15s in sec
                    const currentSec = Math.floor((state.playbackProgress / 100) * totalSec);
                    const mins = Math.floor(currentSec / 60).toString().padStart(2, '0');
                    const secs = (currentSec % 60).toString().padStart(2, '0');
                    elements.playbackTime.textContent = `${mins}:${secs}`;
                } else {
                    state.isPlaying = false;
                    clearInterval(state.playbackInterval);
                    playIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
                }
            }, 500);
        }
    };

    const renderSermons = (filter = 'all') => {
        if (!elements.sermonsGrid) return;
        
        elements.sermonsGrid.innerHTML = '';
        
        const filtered = filter === 'all' 
            ? localSermons 
            : localSermons.filter(s => s.category === filter);
            
        filtered.forEach(sermon => {
            const card = document.createElement('div');
            card.className = 'card sermon-card';
            card.innerHTML = `
                <div class="sermon-type">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                    <span>${sermon.type}</span>
                </div>
                <h4>${sermon.title}</h4>
                <div class="sermon-speaker">By ${sermon.speaker}</div>
                <p>${sermon.summary}</p>
                <div class="sermon-footer">
                    <span>${sermon.date}</span>
                    <div class="sermon-action">
                        <span>Listen Now</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </div>
                </div>
            `;
            
            card.addEventListener('click', () => {
                loadSermon(sermon);
                window.scrollTo({
                    top: document.querySelector('.media-player-container').offsetTop - 100,
                    behavior: 'smooth'
                });
            });
            
            elements.sermonsGrid.appendChild(card);
        });
    };

    // Bind sermon filter button triggers
    elements.filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSermons(btn.getAttribute('data-filter'));
        });
    });

    if (elements.playerPlayBtn) {
        elements.playerPlayBtn.addEventListener('click', togglePlayback);
    }

    // Connect custom timeline scrub clicks
    if (elements.timelineBar) {
        elements.timelineBar.addEventListener('click', (e) => {
            const rect = elements.timelineBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;
            state.playbackProgress = (clickX / width) * 100;
            elements.timelineProgress.style.width = `${state.playbackProgress}%`;
            
            // Adjust current duration counter
            const totalSec = 2295;
            const currentSec = Math.floor((state.playbackProgress / 100) * totalSec);
            const mins = Math.floor(currentSec / 60).toString().padStart(2, '0');
            const secs = (currentSec % 60).toString().padStart(2, '0');
            elements.playbackTime.textContent = `${mins}:${secs}`;
        });
    }

    const fetchSermons = async () => {
        try {
            const { data, error } = await supabase
                .from('sermons')
                .select('*')
                .order('id', { ascending: true });
            if (error) throw error;
            localSermons = data || [];
            
            // Set first sermon on load
            if (localSermons.length > 0) {
                loadSermon(localSermons[0]);
            } else {
                elements.currentPlayerTitle.textContent = "No Sermons Available";
                elements.currentPlayerMeta.textContent = "Please check back later";
            }
            renderSermons();
        } catch (err) {
            console.error("Error loading sermons from Supabase:", err);
        }
    };

    // ----------------------------------------------------
    // 7. Dynamic Calendar Engine
    // ----------------------------------------------------
    const renderEventsForDay = (day) => {
        if (!elements.eventsContainer) return;

        const date = state.calendarDate;
        const year = date.getFullYear();
        const month = date.getMonth();
        const dayOfWeek = new Date(year, month, day).getDay();

        const dayEvents = localEvents.filter(e => e.day === day);

        // Special crossed-out event on December 20
        if (month === 11 && day === 20) {
            elements.eventsContainer.innerHTML = '';
            const listHeader = document.createElement('h3');
            listHeader.className = 'events-list-title';
            listHeader.textContent = `Schedule for December 20, ${year}`;
            elements.eventsContainer.appendChild(listHeader);

            const item = document.createElement('div');
            item.className = 'event-item';
            item.innerHTML = `
                <h4 style="text-decoration: line-through; opacity: 0.75;">Year end Thanksgiving party</h4>
            `;
            elements.eventsContainer.appendChild(item);
            return;
        }

        // Include recurring weekly assemblies if not already listed
        const recurringEvents = [];
        if (dayOfWeek === 0 && dayEvents.length === 0) {
            recurringEvents.push(
                {
                    time: '9:00 AM - 10:00 AM',
                    title: 'Sunday Bible Study',
                    desc: 'Scriptural classes for adults, youth, and children at the Tabunoc Assembly Hall.'
                },
                {
                    time: '10:00 AM - 11:30 AM',
                    title: 'Sunday Worship Service',
                    desc: 'A cappella singing, prayer, preaching, the Lord\'s Supper, and fellowship.'
                }
            );
        } else if (dayOfWeek === 3 && dayEvents.length === 0) {
            recurringEvents.push({
                time: '7:30 PM - 8:30 PM',
                title: 'Wednesday Devotionals',
                desc: 'Open Scripture discussion and congregational prayer meeting.'
            });
        }

        const allEvents = [...dayEvents, ...recurringEvents];

        elements.eventsContainer.innerHTML = '';

        const listHeader = document.createElement('h3');
        listHeader.className = 'events-list-title';

        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        const monthName = monthNames[month];
        listHeader.textContent = `Schedule for ${monthName} ${day}, ${year}`;
        elements.eventsContainer.appendChild(listHeader);

        if (allEvents.length === 0) {
            const noEvents = document.createElement('p');
            noEvents.style.color = 'var(--text-light)';
            noEvents.style.fontStyle = 'italic';
            noEvents.style.marginTop = '20px';
            noEvents.textContent = 'No assemblies scheduled for this date. Check Sundays and Wednesdays for regular Bible studies and worship assemblies.';
            elements.eventsContainer.appendChild(noEvents);
        } else {
            allEvents.forEach(evt => {
                const item = document.createElement('div');
                item.className = 'event-item';
                item.innerHTML = `
                    <div class="event-time-badge">${evt.time}</div>
                    <h4>${evt.title}</h4>
                    <p>${evt.desc}</p>
                `;
                elements.eventsContainer.appendChild(item);
            });
        }
    };

    const renderCalendar = () => {
        if (!elements.calendarDaysContainer) return;

        const date = state.calendarDate;
        const year = date.getFullYear();
        const month = date.getMonth();

        // Get month name
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        if (elements.calendarMonthYear) {
            elements.calendarMonthYear.textContent = `${monthNames[month]} ${year}`;
        }

        // Get first day of month and total days
        const firstDayIndex = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        if (state.selectedCalendarDay > totalDays) {
            state.selectedCalendarDay = 1;
        }

        elements.calendarDaysContainer.innerHTML = '';

        // Render empty cells for days from previous month
        for (let i = 0; i < firstDayIndex; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-day-cell empty-cell';
            elements.calendarDaysContainer.appendChild(emptyCell);
        }

        // Render month days
        for (let day = 1; day <= totalDays; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day-cell';
            dayCell.textContent = day;

            // Highlight current actual day if matched
            const today = new Date();
            if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayCell.classList.add('current-day');
            } else if (day === state.selectedCalendarDay) {
                dayCell.style.borderColor = 'var(--secondary-color)';
            }

            // Mark if day has church events (or regular Sunday/Wednesday assembly)
            const dayOfWeek = new Date(year, month, day).getDay();
            const isDec20 = (month === 11 && day === 20);
            if (isDec20) {
                dayCell.style.textDecoration = 'line-through';
                dayCell.style.opacity = '0.65';
            }
            const hasEvent = isDec20 || localEvents.some(e => e.day === day) || dayOfWeek === 0 || dayOfWeek === 3;
            if (hasEvent) {
                dayCell.classList.add('has-event');
            }

            dayCell.addEventListener('click', () => {
                state.selectedCalendarDay = day;
                renderEventsForDay(day);

                // Toggle active style
                document.querySelectorAll('.calendar-day-cell').forEach(c => c.style.borderColor = 'transparent');
                if (!dayCell.classList.contains('current-day')) {
                    dayCell.style.borderColor = 'var(--secondary-color)';
                }
            });

            elements.calendarDaysContainer.appendChild(dayCell);
        }

        // Display selected date's events
        renderEventsForDay(state.selectedCalendarDay);
    };

    // Wire up Previous / Next Month buttons
    const prevMonthBtn = document.querySelector('[aria-label="Previous Month"]');
    const nextMonthBtn = document.querySelector('[aria-label="Next Month"]');
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() - 1, 1);
            state.selectedCalendarDay = 1;
            renderCalendar();
        });
    }
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', () => {
            state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() + 1, 1);
            state.selectedCalendarDay = 1;
            renderCalendar();
        });
    }

    // Fetch and render calendar events
    const fetchEvents = async () => {
        try {
            const { data, error } = await supabase
                .from('calendar_events')
                .select('*')
                .order('day', { ascending: true });

            if (error) throw error;
            localEvents = data || [];
            renderCalendar();
        } catch (err) {
            console.error("Error fetching calendar events from Supabase:", err);
            // Dynamic fallback if project is paused or offline
            localEvents = [];
            renderCalendar();
        }
    };

    // Render calendar immediately so it never appears blank while Supabase loads
    renderCalendar();
    fetchSermons();
    fetchEvents();

    // ----------------------------------------------------
    // 11. Leaflet Interactive Map Engine
    // ----------------------------------------------------
    const initInteractiveMap = () => {
        const mapContainer = document.getElementById('map');
        if (!mapContainer || state.mapInstance) return;

        // Tabunoc, Talisay City, Cebu coordinates
        const churchCoords = [10.26295, 123.84082];

        // Initialize Map
        state.mapInstance = L.map('map', {
            scrollWheelZoom: false
        }).setView(churchCoords, 17);

        // Load openStreetMap beautiful map tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(state.mapInstance);

        // Create Custom HTML DivIcon to match Burgundy & Gold palette
        const churchIcon = L.divIcon({
            html: `
                <div style="position: relative; width: 36px; height: 36px;">
                    <div style="position: absolute; width: 32px; height: 32px; background: rgba(107, 29, 47, 0.4); border-radius: 50%; animation: mapPulse 2s infinite; left: 2px; top: 2px;"></div>
                    <svg viewBox="0 0 24 24" style="width: 36px; height: 36px; fill: #6b1d2f; stroke: #d4af37; stroke-width: 1.5; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.15)); position: absolute;" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                </div>
            `,
            className: 'custom-map-marker',
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -32]
        });

        // Add Marker to map
        const marker = L.marker(churchCoords, { icon: churchIcon }).addTo(state.mapInstance);

        // Add Leaflet Popup with customized styling
        marker.bindPopup(`
            <div style="font-family: 'Inter', sans-serif; text-align: center; padding: 4px;">
                <h4 style="font-family: 'Playfair Display', serif; font-size: 1.1rem; color: #6b1d2f; margin: 0 0 4px 0;">Church of Christ</h4>
                <p style="font-size: 0.85rem; color: #5c524a; margin: 0 0 8px 0; white-space: nowrap;">Tabunoc, Talisay City, Cebu</p>
                <a href="https://www.google.com/maps/dir/?api=1&destination=10.26295,123.84082" target="_blank" style="display: inline-block; font-size: 0.75rem; color: #b59123; font-weight: 600; text-decoration: underline;">Get Directions</a>
            </div>
        `).openPopup();
    };

    // Add CSS rule for pulse keyframe dynamically
    const styleSheet = document.createElement("style");
    styleSheet.textContent = `
        @keyframes mapPulse {
            0% { transform: scale(0.8); opacity: 0.8; }
            100% { transform: scale(2.2); opacity: 0; }
        }
        .leaflet-popup-content-wrapper {
            background-color: var(--card-bg) !important;
            color: var(--text-primary) !important;
            border-radius: var(--border-radius-sm) !important;
            border: 1px solid var(--border-color) !important;
            box-shadow: var(--shadow-md) !important;
        }
        .leaflet-popup-tip {
            background-color: var(--card-bg) !important;
            border-left: 1px solid var(--border-color) !important;
            border-bottom: 1px solid var(--border-color) !important;
        }
    `;
    document.head.appendChild(styleSheet);
    // ----------------------------------------------------
    // 13. Secure Admin Panel Dashboard Listeners Initialization
    
    // ----------------------------------------------------
    const initAdminPanelListeners = () => {
        const adminPasswordInput = document.getElementById('adminPassword');
        const btnSubmitAdminLogin = document.getElementById('btnSubmitAdminLogin');
        const btnAdminLogout = document.getElementById('btnAdminLogout');
        const adminLoginView = document.getElementById('adminLoginView');
        const adminDashboardView = document.getElementById('adminDashboardView');

        // Admin Session Login
        if (btnSubmitAdminLogin && adminPasswordInput) {
            btnSubmitAdminLogin.addEventListener('click', () => {
                const code = adminPasswordInput.value;
                if (code === '1234') {
                    adminLoginView.style.display = 'none';
                    adminDashboardView.style.display = 'block';
                    adminPasswordInput.value = '';
                    
                    // Fetch and render events only
                    renderAdminCalendar();
                } else {
                    alert('Invalid Admin passcode. Access denied. (Hint: default passcode is 1234)');
                }
            });

            adminPasswordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    btnSubmitAdminLogin.click();
                }
            });
        }

        // Admin Session Logout
        if (btnAdminLogout) {
            btnAdminLogout.addEventListener('click', () => {
                adminLoginView.style.display = 'block';
                adminDashboardView.style.display = 'none';
                adminPasswordInput.value = '';
            });
        }

        // Handle adding a new event        // Handle adding a new event
        const adminAddEventForm = document.getElementById('adminAddEventForm');
        if (adminAddEventForm) {
            adminAddEventForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const dayVal = parseInt(document.getElementById('adminEventDay').value);
                const timeVal = document.getElementById('adminEventTime').value.trim();
                const titleVal = document.getElementById('adminEventTitle').value.trim();
                const descVal = document.getElementById('adminEventDesc').value.trim();
                
                if (!dayVal || dayVal < 1 || dayVal > 31 || !timeVal || !titleVal || !descVal) {
                    alert('Please fill out all required event details correctly.');
                    return;
                }
                
                const newEvent = {
                    id: 'ev-' + Date.now(),
                    day: dayVal,
                    time: timeVal,
                    title: titleVal,
                    desc: descVal
                };
                
                try {
                    const { error: insertErr } = await supabase
                        .from('calendar_events')
                        .insert([newEvent]);
                    
                    if (insertErr) throw insertErr;
                    
                    alert('Event successfully added to the database calendar!');
                    adminAddEventForm.reset();
                    renderAdminCalendar();
                    fetchEvents();
                } catch (err) {
                    console.error("Error adding calendar event to Supabase:", err);
                    alert("Failed to add event to database. Please check connection and try again.");
                }
            });
        }
    };

    const renderAdminCalendar = async () => {
        const adminEventsQueue = document.getElementById('adminEventsQueue');
        const adminEventsCount = document.getElementById('adminEventsCount');
        if (!adminEventsQueue || !adminEventsCount) return;

        try {
            const { data: dbEvents, error } = await supabase
                .from('calendar_events')
                .select('*')
                .order('day', { ascending: true });

            if (error) throw error;

            adminEventsCount.textContent = dbEvents.length;
            adminEventsQueue.innerHTML = '';

            if (dbEvents.length === 0) {
                adminEventsQueue.innerHTML = '<p style="font-size: 0.8rem; color: var(--text-light); font-style: italic;">No events currently scheduled in the database.</p>';
            } else {
                dbEvents.forEach(evt => {
                    const item = document.createElement('div');
                    item.style.background = 'var(--bg-primary)';
                    item.style.padding = '10px 12px';
                    item.style.borderRadius = 'var(--border-radius-sm)';
                    item.style.border = '1px solid var(--border-color)';
                    item.style.fontSize = '0.85rem';
                    item.style.display = 'flex';
                    item.style.justifyContent = 'space-between';
                    item.style.alignItems = 'center';
                    item.style.gap = '10px';

                    item.innerHTML = `
                        <div style="flex: 1; min-width: 0;">
                            <div style="font-weight: 700; font-size: 0.85rem; color: var(--primary-color);">Day ${evt.day} • ${evt.time}</div>
                            <div style="font-weight: 600; color: var(--text-primary); margin: 2px 0;">${evt.title}</div>
                            <div style="color: var(--text-secondary); font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${evt.desc}</div>
                        </div>
                        <button class="btn-delete-event" style="background: var(--accent-red); color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; cursor: pointer; flex-shrink: 0;">Delete</button>
                    `;

                    item.querySelector('.btn-delete-event').addEventListener('click', async () => {
                        if (confirm(`Are you sure you want to delete the event: "${evt.title}"?`)) {
                            try {
                                const { error: deleteErr } = await supabase
                                    .from('calendar_events')
                                    .delete()
                                    .eq('id', evt.id);
                                if (deleteErr) throw deleteErr;
                                
                                renderAdminCalendar();
                                fetchEvents();
                            } catch (err) {
                                console.error("Error deleting event from Supabase:", err);
                                alert("Failed to delete event.");
                            }
                        }
                    });

                    adminEventsQueue.appendChild(item);
                });
            }
        } catch (err) {
            console.error("Error rendering admin calendar events:", err);
        }
    };

    // ----------------------------------------------------
    // 14. Admin Routing hashcheck / hashchange & Cache Initialization
    // ----------------------------------------------------
    const initSectionCache = () => {
        // Cache all existing sections from DOM
        const allSections = document.querySelectorAll('.section');
        allSections.forEach(sec => {
            state.sectionNodes[sec.id] = sec;
        });

        // Determine initial active section based on hash or default to home
        const initialActiveSection = window.location.hash.substring(1) || 'home';

        // Lazy load admin section early if initial hash is admin
        if (initialActiveSection === 'admin') {
            ensureAdminPanelLoaded();
            const adminSec = document.getElementById('admin');
            if (adminSec) {
                state.sectionNodes['admin'] = adminSec;
            }
        }

        // Detach all inactive sections
        Object.keys(state.sectionNodes).forEach(id => {
            if (id !== initialActiveSection) {
                state.sectionNodes[id].remove();
            }
        });
    };

    const handleHashRouting = () => {
        const hash = window.location.hash.substring(1) || 'home';
        if (hash === 'admin' || state.sectionNodes[hash]) {
            navigateTo(hash);
        }
    };

    // ----------------------------------------------------
    // 15. Dynamic Gallery and Lightbox Modal System
    // ----------------------------------------------------
    const renderGallery = (filter = 'all') => {
        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;
        
        galleryGrid.innerHTML = '';
        
        const filtered = filter === 'all' 
            ? galleryImages 
            : galleryImages.filter(img => img.category === filter);
            
        if (filtered.length === 0) {
            const noPhotos = document.createElement('p');
            noPhotos.style.color = 'var(--text-secondary)';
            noPhotos.style.fontStyle = 'italic';
            noPhotos.style.textAlign = 'center';
            noPhotos.style.gridColumn = '1 / -1';
            noPhotos.style.padding = '60px 0';
            noPhotos.style.fontSize = '1.05rem';
            noPhotos.textContent = 'No photos uploaded in this category yet. Check back soon!';
            galleryGrid.appendChild(noPhotos);
            return;
        }

        filtered.forEach(img => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            const categoryLabel = 
                img.category === 'anniversary' ? '22nd Anniversary' : 
                img.category === 'fellowship' ? 'Worship & Fellowship' : 
                img.category === 'baptism' ? 'Baptisms' : 
                img.category === 'kids' ? 'Kids Ministry' : 
                img.category === 'ladies' ? 'Ladies Ministry' :
                img.category === 'community' ? 'Community Outreach' : 'Home Bible Studies';

            item.innerHTML = `
                <img src="${img.src}" alt="${categoryLabel}" loading="lazy">
                <div class="gallery-overlay">
                    <span>${categoryLabel}</span>
                </div>
            `;
            
            item.addEventListener('click', () => {
                openLightbox(img.src);
            });
            
            galleryGrid.appendChild(item);
        });
    };

    const initGalleryFilters = () => {
        const filterBtns = document.querySelectorAll('[data-gallery-filter]');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => {
                    b.classList.remove('active');
                    b.classList.add('btn-outline');
                    b.style.background = 'none';
                    b.style.color = 'inherit';
                });
                
                btn.classList.add('active');
                btn.classList.remove('btn-outline');
                btn.style.background = 'var(--primary-color)';
                btn.style.color = '#ffffff';
                
                const filter = btn.getAttribute('data-gallery-filter');
                renderGallery(filter);
            });
        });
    };

    const openLightbox = (src) => {
        const lightboxModal = document.getElementById('lightboxModal');
        const lightboxImg = document.getElementById('lightboxImg');
        
        if (!lightboxModal || !lightboxImg) return;
        
        lightboxImg.src = src;
        lightboxModal.classList.add('active');
    };
    
    const closeLightbox = () => {
        const lightboxModal = document.getElementById('lightboxModal');
        if (lightboxModal) {
            lightboxModal.classList.remove('active');
        }
    };
    
    const initLightbox = () => {
        const lightboxClose = document.getElementById('lightboxClose');
        const lightboxModal = document.getElementById('lightboxModal');
        
        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }
        
        if (lightboxModal) {
            lightboxModal.addEventListener('click', (e) => {
                if (e.target === lightboxModal) {
                    closeLightbox();
                }
            });
        }
    };

    // Initialize gallery systems
    renderGallery();
    initGalleryFilters();
    initLightbox();

    // Initialize the cache and detach inactive sections on load
    initSectionCache();

    window.addEventListener('hashchange', handleHashRouting);
    // Initial hash check on load
    handleHashRouting();
});
