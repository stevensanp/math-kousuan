# 口算乐园 · 设计规格与验证清单

改引擎、加题型、加关卡前先读这份。题目规则见 `gen-rules.json`。

## 1. 结构

```
首页（6 张口算卡 + 金币/收藏 + 收藏/商店/方法卡/重新开始入口；有进度的口算卡右上角带「↺ 重置」，只重置这一类）
  └─ 关卡选择页（每个口算类型固定 5 关，通关上一关解锁下一关；每关标注敌人名与血量；显示每次闯关的初始状态；有星星的关卡卡右下角带「↺」重置这一关）
       ├─ 挖宝矿洞 mine   点出正确得数 → 挖开岩石，打敌人（五关五个场景 + 动效）
       ├─ 泡泡捕鱼 fish   在游动的鱼里点出正确得数，打敌人
       ├─ 打地鼠 mole     点举着正确得数牌子的捣蛋鬼（本关敌人），敲下去
       ├─ 保龄球 bowl     点写着正确得数的球瓶，球滚过去击倒
       ├─ 热气球 balloon  点写着正确得数的那只热气球，戳破
       └─ 分数百分数（关卡 r1～r5）复用挖宝矿洞：场景、矿镐、宝石与化石都与 a20 共用，只有敌人、配色和题目不同
```

六种玩法**全部是点选作答，不提供键盘输入**（低龄孩子「输数字 + 点确定」一定比敌人出手慢）。核心循环六种玩法一致：**答对打敌人 → 敌人掉血、得金币、可能掉收藏品 → 加暴击率的收藏加暴击率、加防御的收藏加防御（只在这一次游戏里有效）→ 金币买更好的工具 → 更容易赢、更容易出好东西**。

**游戏性两条规则**：① **错题回归**——答错的题记进 `st.requeue`（`queueWrong(st,q,n)`，n 是当前已答对题数：矿洞用 `M.layer`，其余四种用 `st.right`；同一题同时只在队列里出现一次），再答对 3 题后由各 `next*Q()` 里的 `dueWrong()` 优先取出重考（取到时 `st.retest=true`，否则为 false）。重考答对时提示条追加「✅ 这道题你学会了」且不再出现；重考又答错就再排一次。捕鱼 / 地鼠 / 保龄球 / 热气球答错后原题不变，所以同一题是「立刻重做 + 隔 3 题再考」。② **连击奖励**——`comboHeal(combo)`：每连对 5 题回复半颗心（生命按半颗心记账，所以是 `RUN.hp+1`），生命已满不加，状态牌飘「连击 N ❤ 回复半颗心」（`STAT_FX.heal`）。六种玩法答对时都会调 `comboHeal`，两种提示由 `bonusTxt(st,healed)` 统一拼进答对提示条（`.tip .heal` 红、`.tip .learned` 绿）；`HOWTO` 每种玩法第 4 条写的就是这两条规则。

## 2. 敌人、奖励与工具（通用规则）

- **每关一个敌人**：`LEVELS[id].foe = {n 名称, s 造型 blob|golem|bat, c 颜色}`（`s / c` 只是备用字段，画面不再用它们）。敌人形象是**豆包生图的透明底立绘**：25 关各一张，源图 `assets/foe/<关卡id>.png`（200×200、裁掉空白、补成正方形、160 色量化，每张 25～55KB），base64 在 `assets/modules/foe_<关卡id>.b64`，`park.js` 里的 `FOE_IMG` 用 `__FOE_<关卡id>__` 占位、`build_park.py` 构建时替换并断言没有残留。换敌人图：把新图存成 `assets/foe/<id>_raw.png`，跑 `python build/fetch_foes.py`（会跳过已下载的，只重新裁切压缩）再构建。`foeImg(id)` 出战斗条头像（`.bfoeico` 76px，待机 `foeIdle` 轻微呼吸，挨打 / 激怒 / 出手沿用原来的 `foehurt / foeangry / foeatk`），`foePortrait(id,'down' | 'up')` 出结算页 / 失败页的大头像（`.ovfoe`：打赢时敌人侧躺变灰 `foeDown`，被打败时敌人得意地跳 `foeWin`），`loseOverlay`、`mineSettle`、`fishSettle`、`modeSettle` 四处都加了。答对一题打掉 1 点血，暴击打掉 4 点，打倒敌人 = 通关。
- **玩家 4 条属性（单局状态 `RUN`，只在内存里，不进存档）**：生命 10、攻击固定 1、暴击率初始 10%、防御初始 0。
  - 「一次闯关」= 从关卡列表点进任意一关开始，只沿结算页的「下一关」带着走（小关卡之间 4 条属性**带着走**，生命不回满）。
  - 回到关卡列表（`runEnter`）、点「再玩一次 / 再试一次」（`settleActions().bind` 里先 `runReset()` 再 `againFn()`）、被敌人打倒 → 4 条属性回到初始值（`runReset`）。
  - 所以关卡页的「每次闯关都从这里开始」一行永远是初始值，**不放重置按钮**（以前那个「🔄 重置」永远重置不出变化，已删）。
  - 重置分三层：首页「🔄 重新开始」清空全部（`askReset`）；首页口算卡「↺ 重置」只清这一类五关的 `o.lv` 记录（`askResetPack`，金币/工具/收藏不动）；关卡卡「↺」清这一关**及它后面的关**（`askResetLevel`，否则前一关 0 星、后一关有星，解锁会对不上）。两者都复用 `askConfirm(title, text, small, yesLabel, onYes)` 确认框，重置后分别 `renderHome()` / `renderLaunch()`。`.pk` 与 `.lvl` 因此是带 `role="button"` 的 `div`（按钮里不能再套按钮），内层 `.pkreset / .lvlreset` 的点击要 `stopPropagation`。
  - 首页不显示战斗力，因为攻击不再永久增长。
- 暴击：每次答对有 `RUN.crit%` 的概率造成 4 点伤害，暴击率上限 60%（`CRIT_MAX`）。加暴击率的收藏每件加 `5 × 品阶` %（`GEM_CRIT`）。
- 敌人血量固定，不随玩家数值变化：`enemyMax = 14 + 2 × min(3, 关内序号) + (第 5 关 ? 4 : 0)`（`enemyMax`），即 14/16/18/20/**24**。一关约 13～24 题，有暴击时更少。
- **每类的第 5 关是 Boss 关**（`B.boss = 关内序号===4`）：战斗条带金边和「👑 Boss」标签，头像 96px（普通关 76px），血 24。攻击节奏是「普通出手 → 蓄力 → 普通出手 → 蓄力…」（`B.attackN` 奇数时倒计时走满不直接出手，而是 `bossCharge()`）：蓄力条用原来的 `#bgbar`（加 `.charge` 变紫红），时长 = 一个出手周期，头像加 `.charging` 发红光，提示条写「⚠ 蓄力中！连对 2 题就能打断它」。蓄力期间**连对 2 题**（`battleHit` 里累加 `B.chargeHits`）就打断：提示「✅ 打断成功」，Boss 愣住 2 秒（`B.last = now + 2000`，倒计时从 0 开始）；蓄力期间答错照旧让条前进 20%；蓄力条走满则 `bossHeavy()`，掉 `(base+1)×2 − 防御减免` 个半心（第 5 关基础 2 → **3 颗心**，小数类 4 颗心）。打败 Boss 奖励 30 金币（`B.bossBonus`，写进答对提示条），各关的星数规则不变。`bgbar` 的比例要夹在 0～1（被打断后 `B.last` 在未来）。
- 关卡题型 `gen` 可以是一个题型，也可以是一个题型数组（如第 5 关的「大闯关」）：出题前用 `genPick` 随机抽一个再交给 `genOne`。
- **出手倒计时**：关卡可用 `LEVELS[id].pb` 单独指定周期（秒），没写的按 `period = max(4, 6 − 关内序号)`。
  - 现配置：百以内 8 秒（这一类题最费时，用户明确要求放慢）、分数百分数 8 秒（五关都写 `pb:8`）、整数 6 秒、小数 7 秒；矿洞与捕鱼沿用公式（4～6 秒）。
  - 答对 → 倒计时清零。
  - 答错 → 敌人被激怒，倒计时前进 20%（封顶 95%，不会立刻出手；2026-12-08 从 40% 降下来，小玩家反馈连错两次就挨打太狠）。
  - 走满 → 敌人出手，玩家掉 `max(1, base − floor(防御/2))` 颗心，base = 1 + (序号≥2) + 小数包（`enemyDmg`）。
- 玩家 10 颗心（按半颗心结算，`RUN.maxhp=20`），归零 = 失败；防御每 2 点让一次挨打少半颗心，最少掉半颗；「再试一次」重开本关，**本局已得的金币、收藏品全部保留**，生命/暴击率/防御回初始值。
- 金币：每次答对 `(1～3 + 工具加成) × 连击倍数`，连击 ≥3 ×2、≥5 ×3；实时入账，中途退出不丢。
- 掉落：答对后按工具掉率 22/26/30/34/38% 出一件，**每种游戏只掉自己这一套收藏**（`COLSET`）：矿洞掉宝石 8 + 化石 8，捕鱼掉 12 种鱼，打地鼠掉「洞里的小玩意」8 件，保龄球掉「保龄球奖品」8 件，热气球掉「天空收藏」8 件，配平天平掉「实验室小物」8 件，共 60 件（`ALLCOL`）。品阶（1/2/3）随关内序号提高（第 1 关只有 1 阶、第 2 关到 2 阶、第 3 关起 3 阶；权重 6 / 3 / 1）；打倒敌人的最后一击必出当前最高品阶。**重复的收藏自动换成金币**（`DUP_COINS` = 按掉落那件的品阶给 2 / 5 / 10，`item.dup`，照旧加本次游戏内的暴击率 / 防御）；**集齐一整套奖励 30 金币**（`SET_BONUS`，每套一次，记在存档 `mine.setdone = {mine,fish,mole,bowl,balloon,scale}`，`setBonus(key)`；捕到的鱼入图鉴后也会检查鱼类图鉴是否集齐）。两者都通过 `dropText(item)` 拼进「挖到 / 捞到 xx（…）」的括号里；收藏页每套标题后有 `#done_<套>` 显示「✅ 已集齐」（`setDone`）。每件收藏 `k='g'` → 暴击率 +5×品阶%，`k='f'` → 防御 +品阶，**只在这一次游戏里生效**（`applyDrop`）；每套收藏的每个品阶都同时有两种加成。
- 收藏图全是**豆包生图的透明底小图**：`assets/col/<id>.png`（128×128、裁掉空白、补成正方形、128 色，每张 8～25KB）→ `assets/modules/col_<id>.b64`，`park.js` 的 `COL_IMG` 占位、`build_park.py` 构建时替换并断言无残留；`colImg(id)` 出 `<img class="colimg">`，用于掉落弹窗（`.lootpop` 74px）、结算页掉落列表（20px）和收藏页（52px，鱼 62×46）。换图 / 加收藏：改 `GEMS / FOSSILS / HOARD / TROPHY / SKY / FISH` → 生图存成 `assets/col/<id>_raw.png` → `python build/fetch_col.py` → 在 `build_park.py` 的 id 列表里加上新 id → 构建。池塘里游的鱼也用这批生图（见第 3 节）。
- 工具：矿镐 / 鱼竿 / 小锤 / 保龄球 / 弓箭 / 齿轮 六套各 5 档，只对对应玩法生效（`TOOL_SETS`，键为 mine / fish / mole / bowl / balloon / wheel）。售价 0/30/80/150/300；每题多得金币 0/1/2/3/5，掉率见上。买过的永久保留，购买即装备。
- 三星：答错次数 + 挨打次数为 0 → ★★★，1～2 → ★★，3 及以上 → ★（`starsFor(wrong + hits)`）。

## 3. 六种玩法的差异

| | 挖宝矿洞 | 泡泡捕鱼 | 打地鼠 | 保龄球 | 热气球 | 分数轮盘 |
|---|---|---|---|---|---|---|
| 作答方式 | 底部 4 个得数里点 | 4 条游动的鱼里点 | 4 个敌人身前的数字牌里点 | 4 个球瓶里点 | 4 只气球里点 | 4 张挂在旋转表盘上的牌里点（牌在动） |
| 答对的可见反馈 | 岩石碎裂、往下挖一层 | 捕到一条鱼，入鱼类图鉴 | 锤子从右上方抡下来砸在头上、敌人缩回洞 | 球滚过去旋转着撞倒球瓶 | 气球爆开、彩色纸屑 | 表盘急停、中奖牌金框放大、冲击环扩散、画面震一下 |
| 答错 | 岩石不动，**换一题**，敌人激怒 | 该鱼逃走并补一条干扰鱼，**题目不变**，敌人激怒 | 敲空、敌人晃一下，**题目不变** | 球滚进沟里，**题目不变** | 气球晃一晃，**题目不变** | 牌变红、画面红闪抖一下，表盘继续转，**题目不变** |
| 答错反馈 | 正确答案 + fam 方法提示 | 同左 | 同左 | 同左 | 同左 | 同左 |
| 收藏 | 宝石 8 + 化石 8 | 鱼类图鉴 12 种（捕到的鱼入图鉴，掉落也入图鉴） | 洞里的小玩意 8 件 | 保龄球奖品 8 件 | 天空收藏 8 件 | 实验室小物 8 件（`SCI`，id z1–z8） |
| 关卡外观 | `LEVELS[id].bg / rock / scene`，五关五种场景 | `scene` 五关五种水塘 | `scene` 五关五种地面 | 球道 + SVG 球瓶/球 | `scene` 五关五种天空 | `scene` 五关五种表盘（wood / steel / dome / crystal / throne） |
| 使用的工具 | 矿镐 | 鱼竿 | 小锤 | 保龄球 | 弓箭 | 齿轮（`tools.wheel`） |

分数轮盘（`game:'wheel'`，分数百分数专用，代码在 `park.js` 热气球段之后：`WH` 状态、`whSlots`、`startWheel`、`nextWhQ`、`whHit`、`whSpeed`、`whShake`、`whRun`）：舞台 `#whStage[data-scene]` 只换五个颜色变量 `--w1/--w2/--ring/--ring2/--hub/--ink`（木桌 wood / 铁架 steel / 星夜 dome / 水晶 crystal / 王座 throne）。结构是三层同心：`.whrays` 一圈缓慢旋转的放射光、`.whorbit` 一圈跟着转的粗轨道环 + 7 个白色刻度块（"盘在转"主要靠它看出来）、`.whring`（`whSpin` 15s/圈）里挂中央圆盘 `.whhub` 与 4 张答案牌 `.whcard`。

关键在于**牌要永远正着看**：`.whslot` 用 `rotate(n*90deg) translateY(-130px)` 把牌摆到圆周上，里层 `.whalign` 用 `rotate(-n*90deg)` 抵消摆放角度，`.whcard` 自己再跑一个 `whSpinRev`（−360°，与 `.whring` 同速同起点），三层净旋转为 0；`.whhubIn` 同理反向转，题面文字才不会跟着倒。改转速时 **`whSpin` 与 `whSpinRev` 的 duration 必须一起改**（现在都是 15s），否则文字会慢慢歪掉。

点对（`whHit`）：`whRun(false)` 把 ring / hubIn / 每张卡片的 `animationPlayState` 全部 pause（急停），中奖牌加 `.hit`（金框 + `.whlab` 放大 1.2）、中央圆盘加 `.ok`（绿环）、插入 `.whburst` 冲击环（0.75s 扩散到 3.1 倍）、`whShake('shake')` 让整块舞台抖 0.3s，430ms 后结算飘字、820ms 后下一题。点错：牌加 `.bad`（红框）+ `whShake('badshake')`（红闪 + 左右抖），600ms 后复原并可再点，**表盘不停、题目不变**。

`whSpeed()` 用 `Animation.updatePlaybackRate` 给 stage 内所有动画统一加速度（`1 + combo*0.2`，封顶 2.6 倍），连对越多盘转得越快、越难瞄，答错 combo 归零又慢下来——这是这一关最主要的"越玩越紧张"的来源，不要改成重设 `animation-duration`（会跳帧）。

矿洞五关的场景（`scene`）与动效：泥土 `dirt`（滴水、水花、草根、蚯蚓）→ 岩石 `rock`（落碎石、灰尘、石缝）→ 水晶 `crystal`（光点上浮、晶体闪烁、光晕）→ 绿松 `turq`（萤火虫、垂藤、露珠）→ 宝藏 `treasure`（金币闪光、光柱、转动金币）。布景由 `sceneScenery()` 生成静态 SVG，动效由 `sceneDeco()` 生成 `.deco.*` 粒子 + CSS keyframes；挂在 `#mine[data-scene]` 上，切关时先清空 `.scWrap` / `.decoWrap` 再重建。**不要**在 `#mine` 里固定写死某个场景的元素，否则换关会串场景。

矿洞本体是一个真的矿洞（`mineShell()` 由 `startMine` 写进 `#mine`，切关时连同 `.scWrap / .decoWrap / .rchunk / .impact / .chip` 一起清掉重建）：`.mframe` 木支架（顶梁 + 左右立柱 + 两根斜撑，木纹用 repeating-gradient）、左柱旁的 `.ladder`、顶梁下会晃的 `.lantern`（带光晕闪烁）、四角 `.mvign` 暗角。小矿工 `#miner` 站在石头左侧的木板 `.mledge` 上（`left:7%;bottom:112px`，`transform-origin:38% 94%` 即脚底），石头 `#rock` 是不规则的大石头（`clip-path` 多边形 + `::before` 高光 + `::after` 斑点），里面有一张 `.cracks` 裂纹 SVG。换题时石头加 `.enter` 从下方升上来（`rockIn` 只动 transform，不动 opacity，避免动画被节流时石头看不见）。

**真挖矿时序**（`mineDig`）：0ms 矿工加 `.swing`（`minerStrike` 0.6s：24% 向后抡起 −20°，38% 劈下 +33° 正好砸在石头左肩）→ 200ms 石头加 `.hit`（`rockshake` + 裂纹 `crackIn` 画出裂纹）、`mineImpact(rock,false)` 在石头左肩（`rock.left+25%w, rock.top+8%h`）冒白色冲击圈 `.impact`、崩 13 粒 `.chip`、整个 `#mine` 加 `.quake` 震一下 → 440ms 石头加 `.break`（`rockbreak` 压扁下沉并淡出）、`rockShatter()` 生成 8 块 `.rchunk` 翻着掉下去、`#mine` 加 `.digdown` 让布景下沉 34px（镜头往下沉，下一题 `nextMineQ` 时移除）→ 560ms 结算飘字 → 再 720ms 下一题或结算。待机时 `minerDig` 每 2.6 秒也抡一次（72% 处劈下），全局 `setInterval(…,2600)` 在 1870ms 调 `mineImpact(rock,true)` 崩 4 粒小碎石。改矿工位置或石头大小后，冲击点按 `getBoundingClientRect` 自动跟随，不用手调坐标。

捕鱼五关的水塘（`scene`）：荷叶塘 `lotus`（荷叶、荷花、蜻蜓）→ 芦苇塘 `reed`（芦苇、薄雾）→ 珊瑚湾 `coral`（珊瑚、海星、小鱼剪影）→ 夜光塘 `night`（星星、月亮、水母）→ 深海 `deep`（鲸影、光柱）。`pondScene(scene)` 生成 `.pondScene` 里的一整套 SVG/DOM，`#pond[data-scene=...]` 只负责换水色渐变；`startFish` 每次都先清空 `.pondScene/.bub/.weed` 再按本关 `scene` 重建，所以切关不会串场景。

**鱼怎么游、怎么钓**（2026-12-08 重做）：鱼是两层结构 `.fish > .fwrap > (img.fimg + .fnum)`；鱼的图直接用收藏页同一张生图（`pondFish(i)` 取 `COL_IMG[FISH[i].id]`，生图的鱼头朝右，所以 `.fish.L .fimg` 水平翻转），数字牌 `.fnum` 贴在鱼肚子下方，不挡鱼脸。外层 `.fish` 只负责左右平移（`swimR / swimL` 用 `transform: translateX(var(--pw))`，`--pw` 在 `spawnFish` 里按池塘宽度 +150px 算，起点 `left:-130px` 或池塘右侧；**不要再用 `left` 做动画**，会一卡一卡），里层 `.fwrap` 负责 `fishSwim`（±4° 摆尾 + 上下 5px 起伏，`--bd` 让每条鱼错开），鱼尾后面 `.fwrap::after` 会冒一个小气泡。水面是 `.pond::before`（顶部 16px 流动的亮带）和 `.pond::after`（整片来回晃的波光，`mix-blend-mode:screen`），每 1.7 秒在随机位置冒一圈 `.ring.soft` 淡涟漪。

捕鱼是一条完整的钓鱼动作（`fishCatch`）：`freezeFish(el)` 先把游动中的鱼按 `getBoundingClientRect` 定在当前位置（换动画前必须先定住，否则会跳回起点）→ 0ms `hookLine()` 从鱼竿尖 `rodTip()`（钓鱼人立绘右上角，按 `.fisher` 的 rect 算）到鱼嘴画一条 `.fline` 虚线（130ms 画出来）→ 140ms 鱼线绷直、鱼 `.fwrap.hooked` 拼命甩、`pondSplash()` 在鱼的位置炸开水花（椭圆涟漪 + 10 滴 `.drop` 溅起再落下 + 4 个 `.fbub` 气泡）→ 360ms 钓鱼人 `.pull` 往后一仰，鱼用 Web Animations 被拽向竿尖（460ms，`ease-in`），`.fwrap.panic` 边拽边甩，鱼线端点用 `setInterval(40ms)` 跟着鱼走 → 840ms 鱼提到竿尖放大闪一下消失，竿尖右上方弹 `.catchtag`「🐟 捕到 xx」→ 1020ms 下一题或结算。点错的鱼（`fishTap`）：`freezeFish` 后朝游动的方向猛窜 200px 消失（Web Animations），`.fwrap.panic` 乱甩并冒 5 个气泡，650ms 后在同一条泳道补一条别的鱼。注意 headless Chrome 的虚拟时间下 Web Animations 可能停在起始帧，截图验证「收线」时要手动把鱼的 `transform` 设成终点。

热气球五关的天空（`scene`）：清晨 `dawn`（暖色天空、小太阳、淡云、暖色丘陵）→ 午后 `day`（蓝天、太阳、白云、飞鸟）→ 晚霞 `dusk`（橙紫渐变、大落日、紫云、飞鸟）→ 星夜 `night`（深蓝、月牙、星星、深色丘陵）→ 彩虹 `rainbow`（彩虹弧、白云、绿丘）。`balScene(scene)` 生成布景，`#balSky[data-scene=...]` 换天空渐变；气球位置由 `BAL_POS` 固定四档，戳破后本关不立刻复原——下一题用 `.born` 从下方升起重新生成，配合 `.burst` 冲击波与 12 片碎纸（`.confetti`，部分 `.rnd` 是圆片）。

打地鼠五关的地面（`scene`）：草地 `meadow`（SVG 小花 + 蝴蝶）→ 沙丘 `sand`（沙丘、碎石）→ 黄昏 `dusk`（落日、云）→ 菜园 `garden`（栅栏、胡萝卜、蝴蝶）→ 月夜 `moon`（月亮、星星、萤火）。`moleDecor(scene, alt)` 生成装饰，`#moleField[data-scene=...] .mhole` 换地面渐变与地洞颜色；从洞里钻出来的是**这一关的敌人**（`moleImg()` 直接用 `FOE_IMG[MOLE.id]`，和战斗条里是同一张立绘，所以每关长得不一样）；数字牌 `.msign` 是 CSS 画的木牌，立在敌人身前（`left:50%;bottom:32px`，必须高过 `.mrim` 的 46px，否则会被洞口前沿盖住），超过 3 个字符加 `.long` 缩小字号。原来的地鼠立绘 `mole.png / mole.b64` 已不再使用。

保龄球是**四条球道**（`.blanes` 里四个 `.blane`，每道顶端一个 `.pin`，相邻道深浅相间 + 一条凹槽分隔线），球在底线中央，点哪道就滚哪道：`bowlRoll` 把该道中心的横移量写进 `--dx`、需要上升的高度写进 `--dy`，`.ball.roll` 的 `ballRoll` 先横移到该道（20%）再笔直滚上去，一路 `rotate(760deg)` + `scale(.9)`；撞瓶延时 520ms，`.pin.hit` 的 `pinKnock` 先顶起来再朝里摊倒（俯视看是变矮），`bowlDust()` 在撞击点撒木屑，答错则 `.ball.ingutter` 用 `ballGutter` 滚进边沟（`--gx` 是沟的位置）。球停下后 `.ball.parked` 淡出，下一题 `nextBowlQ` 清掉 `roll/ingutter/parked` 还原。

每关的场景里有小角色（豆包生图透明立绘，走 `__MINER__ / __FISHER__ / __HAMMER__ / __ARCHER__` 占位符）：矿洞里的小矿工 `#miner` 用 `minerDig` 每 2.6 秒抡一次镐，镐头落到石头左肩时 `mineImpact(rock,true)` 崩几粒小碎石（答对时的完整砸镐时序见上面「真挖矿时序」）；捕鱼塘的钓鱼人 `.fisher` 站在左下角的木码头 `.pier` 上（码头从塘边伸进水里、两根木桩插在水里；`.fisher` 与 `.pier` 的层级要高于荷叶等装饰，否则人会透出绿色、像浮在水上），轻轻晃，捕到鱼时加 `.pull` 抖一下；打地鼠场里的小锤手 `.hammerkid` 钉在 `.mfield` 右下角（`.mfield` 必须 `position:relative`），点中地鼠时加 `.swing` 抡一下；热气球天空里的弓箭手 `.archer` 由 `startBalloon` 写进 `#balSky`，`balShoot()` 从弓的位置射一支 `.arrow`（Web Animations 算方向和时长），箭到气球才 `.pop`，点错则射偏。

玩法介绍（`HOWTO`）只写 3 条：怎么点、什么时候挨打、10 颗心和掉落怎么变强；其余留给小朋友自己摸索，不要再写成长段落（`check_park.js` 的断言是每类 ≥3 条）。

## 4. 存档 `math-park-v1`

```json
{
  "day": "2026-12-04",
  "pick": [ {题对象×5} ],
  "done": ["题面", "..."],
  "lv":   { "m1": { "s": 2, "c": 48 } },
  "mine": { "coins": 172, "found": { "g1": 1, "f2": 1 }, "owned": [0, 1], "tool": 1 },
  "tools": { "mine": {"owned":[0,1],"eq":1}, "fish": {"owned":[0],"eq":0}, "mole": {"owned":[0],"eq":0}, "bowl": {"owned":[0],"eq":0}, "balloon": {"owned":[0],"eq":0} },
  "fish": { "album": { "s2": 2 } }
}
```

- 分数百分数包（`frac`）的存档与其它包相同：星星记在 `lv.r1～r5`，金币、矿镐、宝石与化石与 a20 共用。
- `lv[id].s` 星数、`.c` 本关最高金币（只增不减）。解锁规则：同类型包内上一关 `s > 0`。
- `mine.coins` 六种玩法共用的钱包；`mine.found` 是各套收藏的件数（鱼的件数在 `fish.album`），只用于图鉴与收藏数，**不再换算成攻击/防御**（数值由内存里的 `RUN` 保管，见第 2 节）。
- `tools[g]` 是升级后的工具存档；`lsGet()` 会把旧版的 `mine.owned / mine.tool` 自动迁移到 `tools.mine`，旧字段保留不删。旧版残留的 `pix.gallery` 已不再读写，可以不管。
- 与旧版《一年级口算挖宝矿洞》的存档键 `math-mine-g1-v1` 互不影响。
- 初始状态（没有存档或点了「重新开始」）：金币 0、收藏 0、所有关卡 0 星、五套工具为基础档；每次闯关都从生命 10 / 攻击 1 / 暴击率 10% / 防御 0 开始。「重新开始」直接 `localStorage.removeItem(LSK)`，由 `lsGet()` 的默认值补齐结构，不要手工逐个字段清零。

## 5. 改法对照

| 想改什么 | 改哪里 |
|---|---|
| 加 / 改一种口算题型 | `assets/modules/bank2.js` 里加生成函数并登记到 `GEN2`（分数题登记在后面的 `Object.assign(GEN, {...})`，用 `mkF` 造题）；在 `gen-rules.json` 同步规则 |
| 加一种口算类型（整张卡） | `park.js` 的 `PACKS` 加一项；`LEVELS` 加 5 关（可复用已有玩法的 `game`）；敌人图加到 `FOE_IMG`、`build_park.py` 的 id 列表、`build/fetch_foes.py` 的映射；`DRILL` 与 `RCARDS` 各加一项并在 `buildRules` 的列表里加上；`print_park.py` 的列表加上；`check_park.js` 的敌人张数断言改成新数量 |
| 加关卡 | `park.js` 的 `LEVELS` 加一项（pack / game / gen / name / sub / foe；矿洞加 bg / rock / scene），再把它补进 `gen-rules.json` 的 `packs[].levels`；`gen` 写数组即为混合大闯关 |
| 改敌人血量、出手周期、伤害 | `park.js` 的 `enemyMax`（血量）、`battleSetup`（period、base）与 `enemyDmg` |
| 改 Boss 关 | `battleSetup`（`boss` 标记、第 5 关血量在 `enemyMax`）、`bossCharge / bossHeavy`、`battleTick / battleHit / battleEnrage` 里的 `B.charge` 分支、奖励 `B.bossBonus`；样式 `.battle.boss` / `.charging` / `#bgbar.charge` |
| 改重复收藏与集齐奖励 | `park.js` 的 `DUP_COINS`、`SET_BONUS`、`applyDrop`、`setBonus`、`dropText` |
| 改暴击率初始值、上限、倍数、宝石/化石加成 | `park.js` 的 `RUN`、`runReset`、`CRIT_MAX / CRIT_DMG / GEM_CRIT`、`applyDrop` |
| 改掉落率、品阶、金币 | `park.js` 顶部的 `TOOL_COST / TOOL_BONUS / TOOL_DROP`、`GEMS / FOSSILS`，`gainCoins`、`rollDrop` |
| 加 / 换收藏品 | `park.js` 的 `GEMS` / `FOSSILS` / `HOARD` / `TROPHY` / `SKY` / `FISH`（`t` 品阶、`k` 加成类型 g 暴击 / f 防御），图在 `assets/col/`，流程见第 2 节「掉落」 |
| 换玩法里出现的对象图形 | 打地鼠钻出来的就是本关敌人立绘（改 `assets/foe/` 里对应的图）；气球在 `park.js` 的 `balloonSVG`；球瓶与保龄球在 `pinSVG()` / `ballSVG()`（SVG，瓶颈红环用 `clipPath` 裁进瓶身） |
| 改敌人造型 | 换 `assets/foe/<关卡id>.png` 后跑 `build/fetch_foes.py` 再构建；一键重拼全部敌人用 `image_gen`（透明底，提示词模板：Q版卡通游戏小反派「名字」+ 外形描述 + 全身正面居中透明背景粗描边扁平明亮配色可爱不吓人，不要文字），`build/sheet_foes.py` 可拼一张一览图 |
| 改玩法手感 | `park.js` 里 `M`（矿洞）/ `F`（捕鱼）/ `MOLE`（地鼠）/ `BOWL`（保龄球）/ `BAL`（热气球）五个状态对象及对应函数；点选类共用 `hitPacket` / `modeWrong` / `modeSettle` |
| 改样式 | `park.css.txt`（乐园、战斗条、捕鱼、三种点选玩法、收藏）、`mine.css.txt`（矿洞 + 五场景布景与动效）、`css_base.txt`（通用控件与打印） |
| 改方法卡文案 | 20 以内：`rc.txt`；其余四类：`park.js` 的 `RCARDS` |

战斗条 DOM（`battleSetup` 运行时创建）：敌人一侧 `#battle`、`#bfoeIco`、`#bhpnum`、`#bhpbar`、`#bgbar`、`#bhint`；玩家状态牌 `#pstat`（矿洞里放在矿洞右上角、吊灯下方，避开右侧木立柱；其余玩法放在题目牌 `.dhead` 上方）内有 `#phearts`、`#pcrit`、`#pdef`。飘字：捡到道具时播放 `statGainFx`（状态牌闪光 + 大图标 `.gico` 弹出 + 火花 `.spk` + 胶囊飘字 `.sgain` + 对应数字 `.bump` 跳动，颜色由 `--gc` 决定：攻击橙红 / 暴击紫 / 防御蓝）；打敌人时用 `.fdmg`（暴击为 `.fdmg.crit`）。

## 6. 构建与验证

```bash
python scripts/build_park.py                      # 生成 assets/math-park.html
node   scripts/check_park.js                      # 必须 syntax ok + ALL PASS
python scripts/print_park.py --shot               # 分页打印页数 + 首页截图，产物在 build/
```

打印页数应为：`a20` 2 页（方法卡 + 72 题口算表），其余五类各 1 页（方法卡 + 36 题练习表；乘除类另含九九表）。

## 7. 浏览器实测清单

每种玩法至少走一遍完整一局：

1. 首页 6 张卡的口算类型、玩法名、示例算式正确；金币、收藏数显示；首页没有每日小测，也没有战斗力。
2. 重新开始：点「🔄 重新开始」弹出确认框；点「我再想想」关闭且进度不变；点「确定，重新开始」后金币 0、收藏 0、所有关卡 ⭐ 0，刷新后仍是初始值，商店五套工具都回到基础档。
2b. 单类重置：只有 ⭐ 不为 0 的口算卡才显示「↺ 重置」；确认后这一类 ⭐ 变 0/5、按钮消失、金币与收藏数不变，其它口算类型不受影响。
2c. 单关重置：只有有星星的关卡卡才显示「↺」；确认后这一关变「未挑战」、后面的关重新带 🔒、「开始」按钮指回这一关，金币与收藏不变。
2. 进入某个口算类型：都是 5 关，第一关可点、后面的关带 🔒；关卡卡显示敌人名与血量；「每次闯关都从这里开始」为 ❤ 10 / 攻击 1 / 暴击率 10% / 防御 0，旁边没有重置按钮；「怎么玩」说明；「开始」按钮指向第一个未通关的关。
3. 任一玩法：答对 → 敌人血 −1（暴击 −4 并显示「暴击 -4」）、飘出伤害数字、倒计时清零、金币增加、底部提示「敌人 −N 血，金币 +N」。
4. 答错 → 敌人变红激怒、倒计时明显前进、提示正确答案与方法；矿洞换题，捕鱼/地鼠/保龄球/热气球题目不变。
5. 不作答等到倒计时走满 → 画面抖动、状态牌少 1 颗心（变灰）、提示「出手了」；答对后这条挨打提示消失。
6. 挨打至 0 颗心 → 「被打败了」弹层，再试一次后敌人满血、状态牌回到 10 心 / 暴击率 10% / 防御 0。
7. 连续答对至打倒 → 结算显示星数、金币、掉落列表和本次状态；捡到加暴击率的收藏时状态牌飘「💥 暴击率 +N%」且暴击率变大，捡到加防御的收藏时飘「🛡 防御 +N」且防御变大。
8. 点「下一关」→ 生命、暴击率、防御原样带过去（生命不回满）；「回关卡列表」→ 关卡页显示同样的数值；点「🔄 重置」→ 回到初始值。
9. 捕鱼：捕到的鱼入图鉴，最后一击必出稀有鱼。打地鼠：点对时锤子从右上方抡下来、约 0.28s 砸在头顶（星芒 + 格子微震），0.31s 时敌人缩回洞、数字牌跟着收起；点错只晃不换题。保龄球：点对时球滚到球瓶、球瓶倒下，点错时球滚到侧边沟里。热气球：点对时气球爆开并撒纸屑，点错时气球只晃。
10. 商店：五套工具各 5 档，买得起的高亮、买不起的置灰；购买后金币扣除并显示「使用中」；回到对应玩法顶部工具图标变化。从关卡页进的商店，顶部与底部按钮都写「← 关卡 / 返回关卡列表」，点完回到原来那种口算的关卡页（「这一次的状态」保留）；从乐园进的商店返回乐园且首页金币立即刷新。
11. 回首页：金币为六种玩法累计值；从首页再进同一种口算 → 状态回到初始值；收藏页七栏（宝石、化石、鱼类图鉴、洞里的小玩意、保龄球奖品、天空收藏、实验室小物）共 60 件，每件按「✦ 暴击率 +N% / 🛡 防御 +N」显示效果，没得到的显示灰色剪影和 ???；打地鼠 / 保龄球 / 热气球里掉落的分别是自己那一套。
12. 错题回归：矿洞第 3 题故意答错并记下题目，之后全答对；第 6 题应是同一道题，答对后提示条带「✅ 这道题你学会了」，再往后这道题不再出现。捕鱼 / 地鼠 / 保龄球 / 热气球答错后原题留着，答对后再过 3 题会再考一次。
14. Boss 关（任选一类点第 5 关）：战斗条有金边和「👑 Boss」标签、血 24；第一次倒计时走满是普通出手，第二次走满变成紫红色蓄力条并提示「连对 2 题就能打断它」。① 全程不答：蓄力条约 8 秒走满，一次掉 3 颗心（小数类 4 颗）。② 蓄力时连对 2 题：提示「打断成功」、Boss 愣 2 秒、不挨打。③ 打败 Boss：最后一条答对提示带「👑 打败 Boss！奖励金币 +30」，金币增加 30。
15. 重复收藏：已有 1 件的收藏再捡到，提示括号里多一句「已经有了 · 换成金币 +2 / +5 / +10」且金币增加；集齐某一套的最后一件时提示「🎉 集齐这一套！奖励金币 +30」，收藏页该套标题后出现「✅ 已集齐」，再捡到不再奖励。
13. 连击奖励：先挨打掉到 8 颗心，连对 5 题后变回 8.5 颗心、状态牌飘「连击 5 ❤ 回复半颗心」；连对第 6～9 题不回血；生命满 10 颗时不回血。
16. 分数百分数：首页第 6 张卡；五关的题面与四个选项都是斜排分数、百分数或整数（如「3/4 + 2/4」「20 × 25%」「4/5 = ?%」）；答错提示给出正确答案和方法；方法卡第 6 个分页可打印（1 页）。
12. 方法卡 6 个分页可切换；切回 20 以内时 `--rck` 重新计算。控制台无报错。

实测注意：浏览器自动化脚本里，答错后矿洞会换题、捕鱼会补鱼，**每点一次都要重新读题**，不要复用上一次算出的答案。百以内出手间隔 8 秒、整数前 3 关 6 秒、小数前 3 关 7 秒、矿洞与捕鱼前 3 关 6 秒，**每一类的第 4、5 关统一 8 秒**（`battleSetup` 里 `idx>=3 ? 8 : (L.pb || 6)`），脚本思考时间超过它就会挨打，判断「答对后是否仍挨打」要看心数而不是提示文字。
矿洞换场景要在进入每一关时截图核对：`#mine` 的 `data-scene` 与布景、粒子都跟着换（泥土滴水、岩石落石、水星光点、绿松萤火虫、宝藏金币），且上一关的元素已被清掉。

## 8. 已知坑

- 分数题：题面里同分母加减的两个分数**不能约分**（要让孩子看到「分母不变」），用 `frRaw()`；分数乘法的两个分数先约成最简再出题（`coprime()`）。干扰项与得数约分后相同就是等价分数，必须排除；候选不足时 `optsFor` 的兜底是「得数 +1、+2…」而不是 `+3u`。
- `RCARDS` 的每一项是 `xx:()=>rcBlock(标题, 副标题, [ 条目... ])`：最后一个条目以 `]]` 结尾，再接 `]`（关条目数组）和 `)`（关 rcBlock），即 `]]])`；`RCARDS` 对象本身用下一行的 `};` 关闭，**不要再加 `]`**（2026-12-08 加分数方法卡时在这里连续出错）。
- 改 `park.js` 后先跑 `node --check assets/modules/park.js` 定位语法错误的行号，比在成品里找快得多。

- 小数一律用整数保存（`u=10`/`100`），比较答案用 `Math.round(Number(input)*q.u)===q.f`，不要直接比较浮点。
- 旧题库（`bank.js`）的题没有 `u`/`ol`，干扰项 `d` 可能为 0；`bank2.js` 的 `genOne` 包装器已统一补 `u=1`、修正 `d`。新增生成函数请用 `mkQ2`。
- 乘法的干扰项是「相邻口诀的积」，不要改成 ±1（太容易排除）。
- 彩虹工具的 SVG 渐变 id 要自增（`toolSVG` 内部计数），否则多个实例共用同一个 id 会丢失着色。
- 捕鱼结算层是 `position:fixed`，不能放在池塘容器里用 `absolute`。
- `check_park.js` 用 `vm` 沙箱分段载入 `park.js`，顶层 `const` 不会挂到沙箱对象上，新加的常量要在同一段末尾用 `__xxx=名字` 导出再断言。脚本开头先用 `new vm.Script(js)` 做整段语法检查——同名的 `const r` 在两个函数里各自声明没问题，但在同一个函数里重复声明会让整页脚本不执行（首页只剩标题和按钮）。
- PowerShell 里不要用内联 `python -c` 写含 `<` 或引号的代码，改为写 `.py` 文件再执行。
- 打地鼠的数字牌 `.msign` 是 CSS 画的木牌，立在敌人身前（敌人立绘上没有画好的牌子）。
- 地洞分两层：`.mmound` 是洞（深色椭圆，`z-index:2`，在地鼠后面）；`.mrim` 是洞口前沿（`z-index:5`，颜色取 `#moleField[data-scene]` 的 `--mr1/--mr2`，盖住地鼠下半身）。敌人 `.mole`（类名沿用）是 `z-index:3`、宽度 60%（≤120px）、`bottom:10px`，所以看起来半个身子在洞里；调 `.mole` 的尺寸或高度要一起调 `.mmound` / `.mrim`，否则会露脚、变成「站在洞后面」。
- 打地鼠的锤子：`.hammer` 插在被点中的 `.mole` 里，`left:50%`、`margin-left:-31px`、`width:62px`、`transform-origin:52% 94%`（旋转支点在柄底），`msmash .46s` 从右上 `translate(26px,-40px) rotate(-62deg)` 抡进来 → 58% 悬在头顶上方 `translate(0,-9px) rotate(5deg)` → 72% 压实 `translate(0,1px) scaleY(.94)` → 86% 抬起并淡出。命中星芒 `.bash` 和压扁 `.mole.bonk` **不能**在点击瞬间加，要放进 `setTimeout(...,280)`，地鼠缩回洞（`remove('up')`）延到 `310ms`，否则锤子还在半空、地鼠已经缩回去。
- 震动格子的类名叫 `.hitcell`（`.mhole.hitcell` + `holeShake`），**不要**再叫 `bash`：`.bash` 是星芒的选择器（`position:absolute;left:50%;width:74px`），加到 `.mhole` 上会把整格变成 66px 的绝对定位卡片、地鼠飞到页头。
- 地鼠的点击是 `#moleField` 上的**事件委托**（`e.target.closest('.mole')` + 必须带 `.up`），不要再给每只地鼠单独绑 `onclick`；装饰层用 `.mhole > div:not(.mole){pointer-events:none}` 放行地鼠，写成 `> div` 会把地鼠一起禁掉。
- 三种点选玩法的作答都在 DOM 上直接绑 `onclick`，**没有键盘事件**；新玩法不要退回「键盘输入 + 确定」。
- 无界面 Chrome 必须带 `--no-sandbox --user-data-dir`；中文 file URL 要先 `encodeURIComponent`。
