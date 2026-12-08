package com.kemai.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@Order(4)
@RequiredArgsConstructor
public class DemoTimelineInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed-demo-content:true}")
    private boolean seedContent;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedContent) return;
        Long count = jdbcTemplate.queryForObject("select count(*) from timeline_periods", Long.class);
        if (count != null && count > 0) return;

        insert(1, "夏", "约前2070", "约前1600", "禹传启，世袭制形成；二里头遗址反映早期国家形态。", "阳城 / 斟鄩",
                "[\"禹传启，王位世袭制形成\",\"二里头遗址反映早期国家的礼制与手工业\",\"约前1600年，商汤灭夏\"]",
                "夏是传统文献记载的早期王朝，具体年代、遗址与王期的对应仍有学术讨论；王位世袭与早期国家形成是学习重点。",
                "[\"禹\",\"启\",\"桀\"]");
        insert(2, "商", "约前1600", "约前1046", "青铜器与甲骨文是商代最有力的证据。", "亳 / 殷",
                "[\"商汤灭夏\",\"盘庚迁殷\",\"甲骨文与青铜器高度发展\",\"牧野之战，商朝灭亡\"]",
                "商代政治与礼制更加成熟，甲骨文把中国有文字可考的历史向前推进。",
                "[\"商汤\",\"盘庚\",\"纣王\"]");
        insert(3, "西周", "约前1046", "前771", "分封制、宗法制与礼乐制度共同维系西周统治。", "镐京",
                "[\"武王伐纣，建立西周\",\"实行分封制与宗法制\",\"周厉王暴政与国人暴动\",\"前771年，犬戎攻破镐京\"]",
                "西周制度对后世政治文化影响深远，但分封制也埋下诸侯割据的隐患。",
                "[\"周武王\",\"周公旦\",\"周厉王\"]");
        insert(4, "春秋", "前770", "前476", "王室衰微，诸侯争霸，铁器与牛耕开始推广。", "洛邑",
                "[\"周平王东迁洛邑\",\"齐桓公、晋文公等先后称霸\",\"铁制农具和牛耕出现\",\"孔子创办私学\"]",
                "春秋是礼崩乐坏与思想活跃并行的时期，社会经济变化推动社会转型。",
                "[\"齐桓公\",\"晋文公\",\"孔子\"]");
        insert(5, "战国", "前475", "前221", "七雄并立，变法图强，百家争鸣。", "七雄都城",
                "[\"三家分晋、田氏代齐\",\"商鞅变法\",\"百家争鸣\",\"秦灭六国\"]",
                "战国时期各国变法推动中央集权与经济发展，为秦统一奠定基础。",
                "[\"商鞅\",\"孟子\",\"庄子\",\"韩非\"]");
        insert(6, "秦", "前221", "前206", "中国历史上第一个统一多民族封建国家建立。", "咸阳",
                "[\"秦王嬴政统一六国\",\"确立皇帝制度与郡县制\",\"统一文字、货币、度量衡\",\"陈胜吴广起义\"]",
                "秦的制度创新影响深远，但暴政也迅速激化矛盾。",
                "[\"秦始皇\",\"李斯\",\"陈胜\",\"吴广\"]");
        insert(7, "西汉", "前202", "公元8", "汉初休养生息，汉武帝时期大一统达到新高度。", "长安",
                "[\"刘邦建立西汉\",\"文景之治\",\"汉武帝大一统\",\"张骞通西域，丝绸之路开辟\"]",
                "西汉巩固了统一多民族国家，丝绸之路扩大了中国与世界的联系。",
                "[\"汉高祖\",\"汉文帝\",\"汉武帝\",\"张骞\"]");
        insert(8, "新", "公元9", "公元23", "王莽建立新朝，托古改制失败。", "常安",
                "[\"王莽代汉建新\",\"托古改制\",\"绿林、赤眉起义\",\"新朝灭亡\"]",
                "新朝短暂而亡，说明脱离社会实际的改制难以成功。",
                "[\"王莽\"]");
        insert(9, "东汉", "公元25", "公元220", "光武中兴，后期外戚宦官交替专权。", "洛阳",
                "[\"刘秀建立东汉\",\"光武中兴\",\"外戚宦官交替专权\",\"黄巾起义\"]",
                "东汉前期恢复社会秩序，后期政治腐败导致割据。",
                "[\"汉光武帝\",\"蔡伦\",\"张仲景\"]");
        insert(10, "三国", "公元220", "公元280", "魏蜀吴鼎立，区域开发与民族交融加强。", "洛阳 / 成都 / 建业",
                "[\"曹丕称帝，建立魏\",\"刘备建立蜀汉\",\"孙权建立吴\",\"西晋统一\"]",
                "三国鼎立是东汉末年割据的延续，也推动了南方与西南的开发。",
                "[\"曹操\",\"刘备\",\"孙权\",\"诸葛亮\"]");
        jdbcTemplate.queryForObject("select setval(pg_get_serial_sequence('timeline_periods','id'), (select max(id) from timeline_periods))", Long.class);
        log.info("Demo timeline ready: 10 periods");
    }

    private void insert(int order, String name, String start, String end, String summary, String capital,
                        String events, String influence, String people) {
        jdbcTemplate.update("""
                insert into timeline_periods
                    (name, start_label, end_label, period_order, summary, capital, key_events, influence, people)
                values (?, ?, ?, ?, ?, ?, cast(? as jsonb), ?, cast(? as jsonb))
                """, name, start, end, order, summary, capital, events, influence, people);
    }
}