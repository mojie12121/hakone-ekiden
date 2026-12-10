/* このファイルは scripts/scrape_entries.py が生成します。手で編集しないでください。 */

export type TeamCategory = 'seed' | 'qualifier' | 'union'

export type EntryRunner = {
  /** 区間（第102回区間エントリーのみ） */
  section: number | null
  /** 区間順位 または 予選会個人順位 */
  sectionRank: number | null
  grade: string
  name: string
  time: string
  /** 公式サイトの選手ページID（区間エントリーのみ） */
  rid: number | null
}

export type EntryTeam = {
  id: number | null
  name: string
  nameZh: string
  category: TeamCategory
  prevRank: number | null
  prevTime: string | null
  yosenRank: number | null
  yosenTime: string | null
  appearances: number | null
  wins: number | null
  officialUrl: string
  rosterSource: `race${number}` | `yosen${number}` | null
  rosterLabel: string | null
  roster: EntryRunner[]
}

export const ENTRY_META = {
  "edition": 103,
  "year": 2027,
  "rosterEdition": 102,
  "rosterYear": 2026,
  "generatedAt": "2026-12-10",
  "sources": [
    {
      "label": "第102回 大会結果",
      "labelZh": "第102届 大会成绩",
      "url": "https://www.hakone-ekiden.jp/record/tournament-detail.php?tn=106"
    },
    {
      "label": "第102回 出場選手リスト",
      "labelZh": "第102届 出场选手名单",
      "url": "https://www.hakone-ekiden.jp/record/tournament-runners.php?tournament_count=102"
    },
    {
      "label": "第103回 予選会 チーム成績",
      "labelZh": "第103届 预选赛 团队成绩",
      "url": "https://www.hakone-ekiden.jp/_assets/2026/103yosen_teamresult.pdf"
    },
    {
      "label": "第103回 予選会 総合結果",
      "labelZh": "第103届 预选赛 综合成绩",
      "url": "https://www.hakone-ekiden.jp/_assets/2026/103yosen_sougou.pdf"
    }
  ]
} as const

export const ENTRY_TEAMS: EntryTeam[] = [
  {
    "name": "青山学院大学",
    "nameZh": "青山学院大学",
    "category": "seed",
    "prevRank": 1,
    "prevTime": "10時間37分34秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 11,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=11",
    "appearances": 31,
    "wins": 9,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "2年",
        "name": "小河原 陽琉",
        "time": "1時間1分47秒",
        "rid": 7708,
        "sectionRank": 16
      },
      {
        "section": 2,
        "grade": "2年",
        "name": "飯田 翔大",
        "time": "1時間6分29秒",
        "rid": 7860,
        "sectionRank": 10
      },
      {
        "section": 3,
        "grade": "4年",
        "name": "宇田川 瞬矢",
        "time": "1時間1分51秒",
        "rid": 7599,
        "sectionRank": 7
      },
      {
        "section": 4,
        "grade": "3年",
        "name": "平松 享祐",
        "time": "1時間0分45秒",
        "rid": 7861,
        "sectionRank": 3
      },
      {
        "section": 5,
        "grade": "4年",
        "name": "黒田 朝日",
        "time": "1時間7分16秒",
        "rid": 7594,
        "sectionRank": 1
      },
      {
        "section": 6,
        "grade": "1年",
        "name": "石川 浩輝",
        "time": "57分15秒",
        "rid": 7862,
        "sectionRank": 3
      },
      {
        "section": 7,
        "grade": "2年",
        "name": "佐藤 愛斗",
        "time": "1時間2分49秒",
        "rid": 7709,
        "sectionRank": 3
      },
      {
        "section": 8,
        "grade": "4年",
        "name": "塩出 翔太",
        "time": "1時間3分45秒",
        "rid": 7597,
        "sectionRank": 1
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "佐藤 有一",
        "time": "1時間7分38秒",
        "rid": 7863,
        "sectionRank": 1
      },
      {
        "section": 10,
        "grade": "2年",
        "name": "折田 壮太",
        "time": "1時間7分59秒",
        "rid": 7864,
        "sectionRank": 2
      }
    ]
  },
  {
    "name": "國學院大學",
    "nameZh": "国学院大学",
    "category": "seed",
    "prevRank": 2,
    "prevTime": "10時間40分7秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 98,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=98",
    "appearances": 19,
    "wins": 0,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "4年",
        "name": "青木 瑠郁",
        "time": "1時間0分28秒",
        "rid": 7498,
        "sectionRank": 1
      },
      {
        "section": 2,
        "grade": "4年",
        "name": "上原 琉翔",
        "time": "1時間7分8秒",
        "rid": 7500,
        "sectionRank": 12
      },
      {
        "section": 3,
        "grade": "3年",
        "name": "野中 恒亨",
        "time": "1時間1分22秒",
        "rid": 7731,
        "sectionRank": 3
      },
      {
        "section": 4,
        "grade": "3年",
        "name": "辻原 輝",
        "time": "1時間0分59秒",
        "rid": 7600,
        "sectionRank": 4
      },
      {
        "section": 5,
        "grade": "1年",
        "name": "高石 樹",
        "time": "1時間10分5秒",
        "rid": 7866,
        "sectionRank": 4
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "後村 光星",
        "time": "58分44秒",
        "rid": 7601,
        "sectionRank": 8
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "高山 豪起",
        "time": "1時間0分54秒",
        "rid": 7501,
        "sectionRank": 1
      },
      {
        "section": 8,
        "grade": "2年",
        "name": "飯国 新太",
        "time": "1時間4分1秒",
        "rid": 7729,
        "sectionRank": 2
      },
      {
        "section": 9,
        "grade": "1年",
        "name": "野田 顕臣",
        "time": "1時間7分53秒",
        "rid": 7867,
        "sectionRank": 3
      },
      {
        "section": 10,
        "grade": "2年",
        "name": "尾熊 迅斗",
        "time": "1時間8分33秒",
        "rid": 7868,
        "sectionRank": 4
      }
    ]
  },
  {
    "name": "順天堂大学",
    "nameZh": "顺天堂大学",
    "category": "seed",
    "prevRank": 3,
    "prevTime": "10時間43分55秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 21,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=21",
    "appearances": 67,
    "wins": 11,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "2年",
        "name": "池間 凛斗",
        "time": "1時間1分20秒",
        "rid": 7894,
        "sectionRank": 9
      },
      {
        "section": 2,
        "grade": "3年",
        "name": "吉岡 大翔",
        "time": "1時間6分28秒",
        "rid": 7606,
        "sectionRank": 9
      },
      {
        "section": 3,
        "grade": "1年",
        "name": "井上 朋哉",
        "time": "1時間1分33秒",
        "rid": 7895,
        "sectionRank": 4
      },
      {
        "section": 4,
        "grade": "2年",
        "name": "川原 琉人",
        "time": "1時間1分57秒",
        "rid": 7826,
        "sectionRank": 8
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "小林 侑世",
        "time": "1時間10分31秒",
        "rid": 7832,
        "sectionRank": 5
      },
      {
        "section": 6,
        "grade": "2年",
        "name": "谷本 昂士郎",
        "time": "58分58秒",
        "rid": 7827,
        "sectionRank": 12
      },
      {
        "section": 7,
        "grade": "2年",
        "name": "玉目 陸",
        "time": "1時間2分21秒",
        "rid": 7831,
        "sectionRank": 2
      },
      {
        "section": 8,
        "grade": "2年",
        "name": "永原 颯磨",
        "time": "1時間4分4秒",
        "rid": 7896,
        "sectionRank": 3
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "石岡 大侑",
        "time": "1時間8分23秒",
        "rid": 7829,
        "sectionRank": 5
      },
      {
        "section": 10,
        "grade": "2年",
        "name": "山本 悠",
        "time": "1時間8分20秒",
        "rid": 7897,
        "sectionRank": 3
      }
    ]
  },
  {
    "name": "早稲田大学",
    "nameZh": "早稻田大学",
    "category": "seed",
    "prevRank": 4,
    "prevTime": "10時間44分29秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 50,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=50",
    "appearances": 95,
    "wins": 13,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "2年",
        "name": "吉倉 ナヤブ直希",
        "time": "1時間0分58秒",
        "rid": 7742,
        "sectionRank": 7
      },
      {
        "section": 2,
        "grade": "4年",
        "name": "山口 智規",
        "time": "1時間5分47秒",
        "rid": 7611,
        "sectionRank": 4
      },
      {
        "section": 3,
        "grade": "2年",
        "name": "山口 竣平",
        "time": "1時間1分54秒",
        "rid": 7739,
        "sectionRank": 8
      },
      {
        "section": 4,
        "grade": "1年",
        "name": "鈴木 琉胤",
        "time": "1時間0分1秒",
        "rid": 7869,
        "sectionRank": 1
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "工藤 慎作",
        "time": "1時間9分46秒",
        "rid": 7613,
        "sectionRank": 3
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "山崎 一吹",
        "time": "58分31秒",
        "rid": 7740,
        "sectionRank": 6
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "間瀬田 純平",
        "time": "1時間3分58秒",
        "rid": 7540,
        "sectionRank": 12
      },
      {
        "section": 8,
        "grade": "1年",
        "name": "堀野 正太",
        "time": "1時間6分9秒",
        "rid": 7870,
        "sectionRank": 16
      },
      {
        "section": 9,
        "grade": "3年",
        "name": "小平 敦之",
        "time": "1時間7分45秒",
        "rid": 7871,
        "sectionRank": 2
      },
      {
        "section": 10,
        "grade": "2年",
        "name": "瀬間 元輔",
        "time": "1時間9分40秒",
        "rid": 7872,
        "sectionRank": 10
      }
    ]
  },
  {
    "name": "中央大学",
    "nameZh": "中央大学",
    "category": "seed",
    "prevRank": 5,
    "prevTime": "10時間44分31秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 28,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=28",
    "appearances": 99,
    "wins": 14,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "藤田 大智",
        "time": "1時間0分37秒",
        "rid": 7800,
        "sectionRank": 2
      },
      {
        "section": 2,
        "grade": "4年",
        "name": "溜池 一太",
        "time": "1時間6分6秒",
        "rid": 7490,
        "sectionRank": 6
      },
      {
        "section": 3,
        "grade": "3年",
        "name": "本間 颯",
        "time": "1時間0分8秒",
        "rid": 7796,
        "sectionRank": 1
      },
      {
        "section": 4,
        "grade": "2年",
        "name": "岡田 開成",
        "time": "1時間0分37秒",
        "rid": 7797,
        "sectionRank": 2
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "柴田 大地",
        "time": "1時間12分16秒",
        "rid": 7592,
        "sectionRank": 11
      },
      {
        "section": 6,
        "grade": "2年",
        "name": "並川 颯太",
        "time": "57分36秒",
        "rid": 7873,
        "sectionRank": 4
      },
      {
        "section": 7,
        "grade": "2年",
        "name": "七枝 直",
        "time": "1時間3分17秒",
        "rid": 7874,
        "sectionRank": 7
      },
      {
        "section": 8,
        "grade": "2年",
        "name": "佐藤 大介",
        "time": "1時間4分34秒",
        "rid": 7794,
        "sectionRank": 4
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "吉居 駿恭",
        "time": "1時間8分47秒",
        "rid": 7491,
        "sectionRank": 8
      },
      {
        "section": 10,
        "grade": "4年",
        "name": "吉中 祐太",
        "time": "1時間10分33秒",
        "rid": 7798,
        "sectionRank": 15
      }
    ]
  },
  {
    "name": "駒澤大学",
    "nameZh": "驹泽大学",
    "category": "seed",
    "prevRank": 6,
    "prevTime": "10時間44分50秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 19,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=19",
    "appearances": 60,
    "wins": 8,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "小山 翔也",
        "time": "1時間0分48秒",
        "rid": 7716,
        "sectionRank": 5
      },
      {
        "section": 2,
        "grade": "2年",
        "name": "桑田 駿介",
        "time": "1時間6分19秒",
        "rid": 7714,
        "sectionRank": 8
      },
      {
        "section": 3,
        "grade": "4年",
        "name": "帰山 侑大",
        "time": "1時間0分51秒",
        "rid": 7587,
        "sectionRank": 2
      },
      {
        "section": 4,
        "grade": "3年",
        "name": "村上 響",
        "time": "1時間3分24秒",
        "rid": 7715,
        "sectionRank": 19
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "安原 海晴",
        "time": "1時間11分38秒",
        "rid": 7712,
        "sectionRank": 7
      },
      {
        "section": 6,
        "grade": "4年",
        "name": "伊藤 蒼唯",
        "time": "56分50秒",
        "rid": 7480,
        "sectionRank": 2
      },
      {
        "section": 7,
        "grade": "2年",
        "name": "谷中 晴",
        "time": "1時間3分38秒",
        "rid": 7713,
        "sectionRank": 9
      },
      {
        "section": 8,
        "grade": "4年",
        "name": "山川 拓馬",
        "time": "1時間4分34秒",
        "rid": 7479,
        "sectionRank": 4
      },
      {
        "section": 9,
        "grade": "2年",
        "name": "菅谷 希弥",
        "time": "1時間9分17秒",
        "rid": 7865,
        "sectionRank": 10
      },
      {
        "section": 10,
        "grade": "4年",
        "name": "佐藤 圭汰",
        "time": "1時間7分31秒",
        "rid": 7586,
        "sectionRank": 1
      }
    ]
  },
  {
    "name": "城西大学",
    "nameZh": "城西大学",
    "category": "seed",
    "prevRank": 7,
    "prevTime": "10時間46分17秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 22,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=22",
    "appearances": 20,
    "wins": 0,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "柴田 侑",
        "time": "1時間0分51秒",
        "rid": 7722,
        "sectionRank": 6
      },
      {
        "section": 2,
        "grade": "4年",
        "name": "キムタイ",
        "time": "1時間5分9秒",
        "rid": 7533,
        "sectionRank": 1
      },
      {
        "section": 3,
        "grade": "2年",
        "name": "小林 竜輝",
        "time": "1時間1分49秒",
        "rid": 7719,
        "sectionRank": 6
      },
      {
        "section": 4,
        "grade": "4年",
        "name": "桜井 優我",
        "time": "1時間3分3秒",
        "rid": 7537,
        "sectionRank": 16
      },
      {
        "section": 5,
        "grade": "4年",
        "name": "斎藤 将也",
        "time": "1時間9分28秒",
        "rid": 7532,
        "sectionRank": 2
      },
      {
        "section": 6,
        "grade": "4年",
        "name": "大沼 良太郎",
        "time": "58分52秒",
        "rid": 7535,
        "sectionRank": 9
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "山中 達貴",
        "time": "1時間2分58秒",
        "rid": 7875,
        "sectionRank": 4
      },
      {
        "section": 8,
        "grade": "3年",
        "name": "小田 伊織",
        "time": "1時間5分26秒",
        "rid": 7623,
        "sectionRank": 13
      },
      {
        "section": 9,
        "grade": "3年",
        "name": "中島 巨翔",
        "time": "1時間8分30秒",
        "rid": 7721,
        "sectionRank": 6
      },
      {
        "section": 10,
        "grade": "4年",
        "name": "岩田 真之",
        "time": "1時間10分11秒",
        "rid": 7720,
        "sectionRank": 13
      }
    ]
  },
  {
    "name": "創価大学",
    "nameZh": "创价大学",
    "category": "seed",
    "prevRank": 8,
    "prevTime": "10時間51分40秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 92,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=92",
    "appearances": 9,
    "wins": 0,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "4年",
        "name": "黒木 陽向",
        "time": "1時間1分43秒",
        "rid": 7745,
        "sectionRank": 14
      },
      {
        "section": 2,
        "grade": "3年",
        "name": "ムチーニ",
        "time": "1時間6分0秒",
        "rid": 7617,
        "sectionRank": 5
      },
      {
        "section": 3,
        "grade": "3年",
        "name": "織橋 巧",
        "time": "1時間2分4秒",
        "rid": 7746,
        "sectionRank": 9
      },
      {
        "section": 4,
        "grade": "2年",
        "name": "山口 翔輝",
        "time": "1時間2分44秒",
        "rid": 7744,
        "sectionRank": 15
      },
      {
        "section": 5,
        "grade": "4年",
        "name": "野沢 悠真",
        "time": "1時間11分31秒",
        "rid": 7495,
        "sectionRank": 6
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "小池 莉希",
        "time": "56分48秒",
        "rid": 7620,
        "sectionRank": 1
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "石丸 惇那",
        "time": "1時間4分46秒",
        "rid": 7497,
        "sectionRank": 17
      },
      {
        "section": 8,
        "grade": "1年",
        "name": "衣川 勇太",
        "time": "1時間5分14秒",
        "rid": 7876,
        "sectionRank": 11
      },
      {
        "section": 9,
        "grade": "2年",
        "name": "榎木 凜太朗",
        "time": "1時間10分6秒",
        "rid": 7877,
        "sectionRank": 18
      },
      {
        "section": 10,
        "grade": "3年",
        "name": "斉藤 大空",
        "time": "1時間10分44秒",
        "rid": 7743,
        "sectionRank": 17
      }
    ]
  },
  {
    "name": "帝京大学",
    "nameZh": "帝京大学",
    "category": "seed",
    "prevRank": 9,
    "prevTime": "10時間53分15秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 30,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=30",
    "appearances": 27,
    "wins": 0,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "原 悠太",
        "time": "1時間3分9秒",
        "rid": 7887,
        "sectionRank": 19
      },
      {
        "section": 2,
        "grade": "3年",
        "name": "楠岡 由浩",
        "time": "1時間11分50秒",
        "rid": 7747,
        "sectionRank": 20
      },
      {
        "section": 3,
        "grade": "4年",
        "name": "島田 晃希",
        "time": "1時間1分44秒",
        "rid": 7640,
        "sectionRank": 5
      },
      {
        "section": 4,
        "grade": "3年",
        "name": "谷口 颯太",
        "time": "1時間1分51秒",
        "rid": 7888,
        "sectionRank": 7
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "浅川 侑大",
        "time": "1時間11分51秒",
        "rid": 7748,
        "sectionRank": 8
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "広田 陸",
        "time": "58分31秒",
        "rid": 7753,
        "sectionRank": 6
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "柴戸 遼太",
        "time": "1時間3分7秒",
        "rid": 7505,
        "sectionRank": 6
      },
      {
        "section": 8,
        "grade": "2年",
        "name": "松井 一",
        "time": "1時間4分34秒",
        "rid": 7889,
        "sectionRank": 4
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "尾崎 仁哉",
        "time": "1時間7分55秒",
        "rid": 7638,
        "sectionRank": 4
      },
      {
        "section": 10,
        "grade": "4年",
        "name": "鎗田 大輝",
        "time": "1時間8分43秒",
        "rid": 7751,
        "sectionRank": 5
      }
    ]
  },
  {
    "name": "日本大学",
    "nameZh": "日本大学",
    "category": "seed",
    "prevRank": 10,
    "prevTime": "10時間53分56秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 38,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=38",
    "appearances": 92,
    "wins": 12,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "山口 彰太",
        "time": "1時間2分8秒",
        "rid": 7804,
        "sectionRank": 17
      },
      {
        "section": 2,
        "grade": "3年",
        "name": "キップケメイ",
        "time": "1時間5分42秒",
        "rid": 7649,
        "sectionRank": 2
      },
      {
        "section": 3,
        "grade": "4年",
        "name": "冨田 悠晟",
        "time": "1時間2分30秒",
        "rid": 7803,
        "sectionRank": 14
      },
      {
        "section": 4,
        "grade": "3年",
        "name": "片桐 禅太",
        "time": "1時間2分41秒",
        "rid": 7901,
        "sectionRank": 14
      },
      {
        "section": 5,
        "grade": "4年",
        "name": "鈴木 孔士",
        "time": "1時間11分59秒",
        "rid": 7655,
        "sectionRank": 9
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "山口 聡太",
        "time": "59分19秒",
        "rid": 7802,
        "sectionRank": 15
      },
      {
        "section": 7,
        "grade": "3年",
        "name": "天野 啓太",
        "time": "1時間3分38秒",
        "rid": 7902,
        "sectionRank": 9
      },
      {
        "section": 8,
        "grade": "4年",
        "name": "山口 月暉",
        "time": "1時間6分46秒",
        "rid": 7653,
        "sectionRank": 18
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "中沢 星音",
        "time": "1時間9分33秒",
        "rid": 7656,
        "sectionRank": 13
      },
      {
        "section": 10,
        "grade": "4年",
        "name": "大仲 竜平",
        "time": "1時間9分40秒",
        "rid": 7657,
        "sectionRank": 10
      }
    ]
  },
  {
    "name": "専修大学",
    "nameZh": "专修大学",
    "category": "qualifier",
    "prevRank": null,
    "prevTime": null,
    "yosenRank": 4,
    "yosenTime": "10時間33分42秒",
    "id": 24,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=24",
    "appearances": 72,
    "wins": 1,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 18,
        "grade": "2年",
        "name": "向田　泰誠",
        "time": "1:02:41",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 31,
        "grade": "1年",
        "name": "ｻﾐｭｴﾙｶﾞﾕ",
        "time": "1:02:49",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 40,
        "grade": "3年",
        "name": "西岳　政宗",
        "time": "1:02:56",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 53,
        "grade": "3年",
        "name": "水津　智哉",
        "time": "1:03:12",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 66,
        "grade": "4年",
        "name": "平松　龍青",
        "time": "1:03:25",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 67,
        "grade": "4年",
        "name": "具志堅一斗",
        "time": "1:03:26",
        "rid": 7775
      },
      {
        "section": null,
        "sectionRank": 73,
        "grade": "4年",
        "name": "丹　柊太郎",
        "time": "1:03:39",
        "rid": 7774
      },
      {
        "section": null,
        "sectionRank": 75,
        "grade": "4年",
        "name": "上山　詩樹",
        "time": "1:03:41",
        "rid": 7767
      },
      {
        "section": null,
        "sectionRank": 91,
        "grade": "2年",
        "name": "安斎　陸久",
        "time": "1:03:50",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 113,
        "grade": "3年",
        "name": "田口　萩太",
        "time": "1:04:03",
        "rid": 7773
      }
    ]
  },
  {
    "name": "法政大学",
    "nameZh": "法政大学",
    "category": "qualifier",
    "prevRank": null,
    "prevTime": null,
    "yosenRank": 10,
    "yosenTime": "10時間40分08秒",
    "id": 43,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=43",
    "appearances": 85,
    "wins": 0,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 37,
        "grade": "4年",
        "name": "平井　蒼大",
        "time": "1:02:56",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 42,
        "grade": "4年",
        "name": "野田　晶斗",
        "time": "1:02:59",
        "rid": 7614
      },
      {
        "section": null,
        "sectionRank": 74,
        "grade": "4年",
        "name": "田井中悠成",
        "time": "1:03:40",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 76,
        "grade": "4年",
        "name": "星野　泰地",
        "time": "1:03:42",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 99,
        "grade": "3年",
        "name": "福田　大馳",
        "time": "1:03:54",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 103,
        "grade": "4年",
        "name": "湯田陽平兵",
        "time": "1:03:57",
        "rid": 7736
      },
      {
        "section": null,
        "sectionRank": 151,
        "grade": "3年",
        "name": "青手木陽太",
        "time": "1:04:25",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 179,
        "grade": "3年",
        "name": "加庭　翔太",
        "time": "1:04:48",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 186,
        "grade": "4年",
        "name": "重山　弘徳",
        "time": "1:04:51",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 191,
        "grade": "2年",
        "name": "大枝　颯太",
        "time": "1:04:56",
        "rid": null
      }
    ]
  },
  {
    "name": "中央学院大学",
    "nameZh": "中央学院大学",
    "category": "qualifier",
    "prevRank": 11,
    "prevTime": "10時間54分51秒",
    "yosenRank": 2,
    "yosenTime": "10時間33分31秒",
    "id": 27,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=27",
    "appearances": 25,
    "wins": 0,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 13,
        "grade": "2年",
        "name": "小川　優晴",
        "time": "1:02:30",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 20,
        "grade": "4年",
        "name": "林　愛斗",
        "time": "1:02:43",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 22,
        "grade": "3年",
        "name": "長部虎太郎",
        "time": "1:02:46",
        "rid": 7788
      },
      {
        "section": null,
        "sectionRank": 43,
        "grade": "4年",
        "name": "市川　大世",
        "time": "1:02:59",
        "rid": 7791
      },
      {
        "section": null,
        "sectionRank": 50,
        "grade": "3年",
        "name": "三代田宏太朗",
        "time": "1:03:10",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 56,
        "grade": "3年",
        "name": "米田　昂太",
        "time": "1:03:13",
        "rid": 7890
      },
      {
        "section": null,
        "sectionRank": 83,
        "grade": "3年",
        "name": "長友　英吾",
        "time": "1:03:45",
        "rid": 7790
      },
      {
        "section": null,
        "sectionRank": 94,
        "grade": "3年",
        "name": "徳善　龍",
        "time": "1:03:51",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 108,
        "grade": "2年",
        "name": "一ノ瀬慎太",
        "time": "1:04:00",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 163,
        "grade": "1年",
        "name": "佐藤　悠斗",
        "time": "1:04:34",
        "rid": null
      }
    ]
  },
  {
    "name": "東海大学",
    "nameZh": "东海大学",
    "category": "qualifier",
    "prevRank": 12,
    "prevTime": "10時間55分1秒",
    "yosenRank": 3,
    "yosenTime": "10時間33分41秒",
    "id": 31,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=31",
    "appearances": 52,
    "wins": 1,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 10,
        "grade": "4年",
        "name": "永本　　脩",
        "time": "1:02:19",
        "rid": 7904
      },
      {
        "section": null,
        "sectionRank": 12,
        "grade": "3年",
        "name": "中野　純平",
        "time": "1:02:25",
        "rid": 7907
      },
      {
        "section": null,
        "sectionRank": 14,
        "grade": "4年",
        "name": "南坂　柚汰",
        "time": "1:02:34",
        "rid": 7680
      },
      {
        "section": null,
        "sectionRank": 25,
        "grade": "3年",
        "name": "平井　璃空",
        "time": "1:02:48",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 46,
        "grade": "4年",
        "name": "可児　悠貴",
        "time": "1:03:04",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 57,
        "grade": "4年",
        "name": "矢口　陽太",
        "time": "1:03:13",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 85,
        "grade": "2年",
        "name": "松山　優太",
        "time": "1:03:46",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 145,
        "grade": "2年",
        "name": "松山　唯人",
        "time": "1:04:19",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 159,
        "grade": "3年",
        "name": "佐野　鈴太",
        "time": "1:04:28",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 173,
        "grade": "3年",
        "name": "岩根　正悟",
        "time": "1:04:45",
        "rid": null
      }
    ]
  },
  {
    "name": "神奈川大学",
    "nameZh": "神奈川大学",
    "category": "qualifier",
    "prevRank": 13,
    "prevTime": "10時間55分9秒",
    "yosenRank": 8,
    "yosenTime": "10時間36分48秒",
    "id": 13,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=13",
    "appearances": 50,
    "wins": 2,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 15,
        "grade": "3年",
        "name": "上田　航大",
        "time": "1:02:35",
        "rid": 7818
      },
      {
        "section": null,
        "sectionRank": 33,
        "grade": "4年",
        "name": "平川　瑠星",
        "time": "1:02:52",
        "rid": 7914
      },
      {
        "section": null,
        "sectionRank": 49,
        "grade": "4年",
        "name": "花井　　創",
        "time": "1:03:09",
        "rid": 7916
      },
      {
        "section": null,
        "sectionRank": 70,
        "grade": "4年",
        "name": "大岩　　蓮",
        "time": "1:03:35",
        "rid": 7825
      },
      {
        "section": null,
        "sectionRank": 100,
        "grade": "1年",
        "name": "山崎　碧葉",
        "time": "1:03:54",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 102,
        "grade": "4年",
        "name": "新妻　玲旺",
        "time": "1:03:56",
        "rid": 7663
      },
      {
        "section": null,
        "sectionRank": 105,
        "grade": "4年",
        "name": "森　　稜真",
        "time": "1:03:58",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 127,
        "grade": "2年",
        "name": "清水　陽永",
        "time": "1:04:13",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 135,
        "grade": "1年",
        "name": "佐藤　柊斗",
        "time": "1:04:18",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 137,
        "grade": "1年",
        "name": "豊川　滉大",
        "time": "1:04:18",
        "rid": null
      }
    ]
  },
  {
    "name": "東洋大学",
    "nameZh": "东洋大学",
    "category": "qualifier",
    "prevRank": 14,
    "prevTime": "10時間56分27秒",
    "yosenRank": 1,
    "yosenTime": "10時間31分30秒",
    "id": 36,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=36",
    "appearances": 84,
    "wins": 4,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 4,
        "grade": "3年",
        "name": "宮崎　　優",
        "time": "1:01:05",
        "rid": 7724
      },
      {
        "section": null,
        "sectionRank": 29,
        "grade": "4年",
        "name": "馬場　大翔",
        "time": "1:02:49",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 30,
        "grade": "3年",
        "name": "内堀　　勇",
        "time": "1:02:49",
        "rid": 7725
      },
      {
        "section": null,
        "sectionRank": 36,
        "grade": "3年",
        "name": "松井　海斗",
        "time": "1:02:55",
        "rid": 7884
      },
      {
        "section": null,
        "sectionRank": 47,
        "grade": "4年",
        "name": "薄根　大河",
        "time": "1:03:05",
        "rid": 7726
      },
      {
        "section": null,
        "sectionRank": 64,
        "grade": "4年",
        "name": "倉本　晃羽",
        "time": "1:03:23",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 80,
        "grade": "3年",
        "name": "陳内　紫音",
        "time": "1:03:43",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 84,
        "grade": "2年",
        "name": "小野　真和",
        "time": "1:03:46",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 90,
        "grade": "2年",
        "name": "生天目　温",
        "time": "1:03:49",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 118,
        "grade": "1年",
        "name": "世利　雄太",
        "time": "1:04:06",
        "rid": null
      }
    ]
  },
  {
    "name": "日本体育大学",
    "nameZh": "日本体育大学",
    "category": "qualifier",
    "prevRank": 15,
    "prevTime": "10時間56分42秒",
    "yosenRank": 9,
    "yosenTime": "10時間39分52秒",
    "id": 39,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=39",
    "appearances": 77,
    "wins": 10,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 35,
        "grade": "2年",
        "name": "夏見　虹郎",
        "time": "1:02:52",
        "rid": 7925
      },
      {
        "section": null,
        "sectionRank": 52,
        "grade": "3年",
        "name": "佐藤　大和",
        "time": "1:03:12",
        "rid": 7781
      },
      {
        "section": null,
        "sectionRank": 89,
        "grade": "3年",
        "name": "荻野　桂輔",
        "time": "1:03:49",
        "rid": 7923
      },
      {
        "section": null,
        "sectionRank": 107,
        "grade": "2年",
        "name": "水津　勇人",
        "time": "1:04:00",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 111,
        "grade": "3年",
        "name": "山上　勇希",
        "time": "1:04:01",
        "rid": 7924
      },
      {
        "section": null,
        "sectionRank": 129,
        "grade": "3年",
        "name": "永見進之介",
        "time": "1:04:14",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 147,
        "grade": "3年",
        "name": "樋村　銀河",
        "time": "1:04:21",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 148,
        "grade": "4年",
        "name": "天瀬　海斗",
        "time": "1:04:22",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 161,
        "grade": "4年",
        "name": "大島　脩太",
        "time": "1:04:30",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 162,
        "grade": "3年",
        "name": "國井　飛慎",
        "time": "1:04:31",
        "rid": null
      }
    ]
  },
  {
    "name": "山梨学院大学",
    "nameZh": "山梨学院大学",
    "category": "qualifier",
    "prevRank": 17,
    "prevTime": "10時間58分20秒",
    "yosenRank": 6,
    "yosenTime": "10時間35分18秒",
    "id": 45,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=45",
    "appearances": 39,
    "wins": 3,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 1,
        "grade": "4年",
        "name": "ﾌﾞﾗｲｱﾝｷﾋﾟｴｺﾞ",
        "time": "1:00:48",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 26,
        "grade": "4年",
        "name": "和田　瑛登",
        "time": "1:02:48",
        "rid": 7701
      },
      {
        "section": null,
        "sectionRank": 34,
        "grade": "3年",
        "name": "松岡　一星",
        "time": "1:02:52",
        "rid": 7899
      },
      {
        "section": null,
        "sectionRank": 51,
        "grade": "4年",
        "name": "占部　大和",
        "time": "1:03:10",
        "rid": 7705
      },
      {
        "section": null,
        "sectionRank": 121,
        "grade": "3年",
        "name": "綱本　幸栄",
        "time": "1:04:09",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 122,
        "grade": "4年",
        "name": "平井　翼",
        "time": "1:04:09",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 132,
        "grade": "4年",
        "name": "土生　慶人",
        "time": "1:04:17",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 140,
        "grade": "3年",
        "name": "高橋　楓河",
        "time": "1:04:18",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 143,
        "grade": "2年",
        "name": "森田　　清",
        "time": "1:04:19",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 160,
        "grade": "4年",
        "name": "傳法谷　元",
        "time": "1:04:28",
        "rid": null
      }
    ]
  },
  {
    "name": "東京農業大学",
    "nameZh": "东京农业大学",
    "category": "qualifier",
    "prevRank": 18,
    "prevTime": "11時間1分12秒",
    "yosenRank": 5,
    "yosenTime": "10時間34分33秒",
    "id": 34,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=34",
    "appearances": 71,
    "wins": 0,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 7,
        "grade": "4年",
        "name": "前田　和摩",
        "time": "1:01:57",
        "rid": 7687
      },
      {
        "section": null,
        "sectionRank": 28,
        "grade": "2年",
        "name": "内田　温規",
        "time": "1:02:48",
        "rid": 7910
      },
      {
        "section": null,
        "sectionRank": 54,
        "grade": "4年",
        "name": "植月　俊太",
        "time": "1:03:12",
        "rid": 7686
      },
      {
        "section": null,
        "sectionRank": 55,
        "grade": "3年",
        "name": "菅野　優空",
        "time": "1:03:13",
        "rid": 7912
      },
      {
        "section": null,
        "sectionRank": 60,
        "grade": "3年",
        "name": "菅原　匠人",
        "time": "1:03:15",
        "rid": 7911
      },
      {
        "section": null,
        "sectionRank": 82,
        "grade": "2年",
        "name": "森本　守勇",
        "time": "1:03:45",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 86,
        "grade": "3年",
        "name": "生田鼓太郎",
        "time": "1:03:46",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 101,
        "grade": "1年",
        "name": "野田　修人",
        "time": "1:03:54",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 141,
        "grade": "3年",
        "name": "山内　悠良",
        "time": "1:04:18",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 152,
        "grade": "4年",
        "name": "渡邉　有翔",
        "time": "1:04:25",
        "rid": null
      }
    ]
  },
  {
    "name": "大東文化大学",
    "nameZh": "大东文化大学",
    "category": "qualifier",
    "prevRank": 19,
    "prevTime": "11時間4分57秒",
    "yosenRank": 7,
    "yosenTime": "10時間35分23秒",
    "id": 25,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=25",
    "appearances": 54,
    "wins": 4,
    "rosterSource": "yosen103",
    "rosterLabel": "第103回予選会 メンバー",
    "roster": [
      {
        "section": null,
        "sectionRank": 23,
        "grade": "3年",
        "name": "大濱　逞真",
        "time": "1:02:46",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 45,
        "grade": "3年",
        "name": "松浦　輝仁",
        "time": "1:03:03",
        "rid": 7918
      },
      {
        "section": null,
        "sectionRank": 58,
        "grade": "4年",
        "name": "藤原　幹大",
        "time": "1:03:14",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 62,
        "grade": "2年",
        "name": "菅﨑　大翔",
        "time": "1:03:20",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 71,
        "grade": "2年",
        "name": "上田　翔大",
        "time": "1:03:36",
        "rid": 7919
      },
      {
        "section": null,
        "sectionRank": 72,
        "grade": "3年",
        "name": "中澤　真大",
        "time": "1:03:38",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 95,
        "grade": "3年",
        "name": "野﨑　　想",
        "time": "1:03:52",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 96,
        "grade": "2年",
        "name": "鈴木　　要",
        "time": "1:03:52",
        "rid": null
      },
      {
        "section": null,
        "sectionRank": 104,
        "grade": "4年",
        "name": "棟方　一楽",
        "time": "1:03:57",
        "rid": 7755
      },
      {
        "section": null,
        "sectionRank": 116,
        "grade": "1年",
        "name": "若林　　司",
        "time": "1:04:05",
        "rid": null
      }
    ]
  },
  {
    "name": "関東学生連合",
    "nameZh": "关东学生联队",
    "category": "union",
    "prevRank": null,
    "prevTime": "10時間57分35秒",
    "yosenRank": null,
    "yosenTime": null,
    "id": 93,
    "officialUrl": "https://www.hakone-ekiden.jp/record/university.php?university_id=93",
    "appearances": null,
    "wins": null,
    "rosterSource": "race102",
    "rosterLabel": "第102回 区間エントリー",
    "roster": [
      {
        "section": 1,
        "grade": "3年",
        "name": "川崎 颯",
        "time": "1時間0分38秒",
        "rid": 7930,
        "sectionRank": null
      },
      {
        "section": 2,
        "grade": "3年",
        "name": "古橋 希翁",
        "time": "1時間7分59秒",
        "rid": 7931,
        "sectionRank": null
      },
      {
        "section": 3,
        "grade": "4年",
        "name": "大島 史也",
        "time": "1時間3分21秒",
        "rid": 7932,
        "sectionRank": null
      },
      {
        "section": 4,
        "grade": "",
        "name": "本多 健亮",
        "time": "1時間3分25秒",
        "rid": 7933,
        "sectionRank": null
      },
      {
        "section": 5,
        "grade": "3年",
        "name": "高橋 歩夢",
        "time": "1時間16分39秒",
        "rid": 7934,
        "sectionRank": null
      },
      {
        "section": 6,
        "grade": "3年",
        "name": "山中 寿世夢",
        "time": "59分26秒",
        "rid": 7935,
        "sectionRank": null
      },
      {
        "section": 7,
        "grade": "4年",
        "name": "秋吉 拓真",
        "time": "1時間2分53秒",
        "rid": 7844,
        "sectionRank": null
      },
      {
        "section": 8,
        "grade": "4年",
        "name": "横尾 皓",
        "time": "1時間5分28秒",
        "rid": 7936,
        "sectionRank": null
      },
      {
        "section": 9,
        "grade": "4年",
        "name": "染谷 雄輝",
        "time": "1時間9分13秒",
        "rid": 7937,
        "sectionRank": null
      },
      {
        "section": 10,
        "grade": "3年",
        "name": "佐野 颯人",
        "time": "1時間8分33秒",
        "rid": 7938,
        "sectionRank": null
      }
    ]
  }
]
