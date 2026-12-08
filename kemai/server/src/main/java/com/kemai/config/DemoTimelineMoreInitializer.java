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
@Order(5)
@RequiredArgsConstructor
public class DemoTimelineMoreInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed-demo-content:true}")
    private boolean seedContent;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedContent) return;
        insert(11, "西晋", "266", "316", "短暂统一，门阀政治与八王之乱。", "洛阳",
                "[\"司马炎建立西晋\",\"灭吴统一\",\"八王之乱\",\"永嘉之乱\"]",
                "西晋统一短暂，内乱与民族矛盾导致迅速衰亡。", "[\"晋武帝\",\"司马睿\"]");
        insert(12, "东晋", "317", "420", "衣冠南渡，江南开发与门阀政治。", "建康",
                "[\"司马睿建立东晋\",\"淝水之战\",\"江南得到进一步开发\",\"刘裕代晋\"]",
                "东晋偏安江南，南北对峙与民族交融加深。", "[\"晋元帝\",\"谢安\",\"王导\"]");
        insert(13, "南北朝", "420", "589", "南北政权并立，民族交融与区域开发。", "建康 / 洛阳",
                "[\"南朝宋齐梁陈更替\",\"北魏孝文帝改革\",\"民族交融加强\",\"隋灭陈统一\"]",
                "南北对峙中孕育统一因素，孝文帝改革推动民族交融。", "[\"孝文帝\",\"梁武帝\"]");
        insert(14, "隋", "581", "618", "重新统一，创三省六部与科举。", "大兴",
                "[\"杨坚建立隋朝\",\"灭陈统一\",\"开通大运河\",\"创立科举制\"]",
                "隋的制度创新为唐的繁荣奠定基础，但滥用民力迅速灭亡。", "[\"隋文帝\",\"隋炀帝\"]");
        insert(15, "唐", "618", "907", "开放包容，制度成熟，经济文化繁荣。", "长安",
                "[\"贞观之治\",\"开元盛世\",\"安史之乱\",\"黄巢起义\"]",
                "唐朝前期国力强盛、中外交流频繁，后期藩镇割据走向衰亡。", "[\"唐太宗\",\"武则天\",\"唐玄宗\",\"李白\"]");
        insert(16, "五代十国", "907", "960", "政权更迭频繁，南方经济持续发展。", "开封 / 各割据政权",
                "[\"朱温建立后梁\",\"五代更替\",\"十国并立\",\"赵匡胤建立北宋\"]",
                "分裂中孕育统一，南方经济地位上升。", "[\"朱温\",\"赵匡胤\"]");
        insert(17, "北宋", "960", "1127", "重文轻武，商业繁荣，城市生活丰富。", "开封",
                "[\"陈桥兵变，建立北宋\",\"澶渊之盟\",\"王安石变法\",\"靖康之变\"]",
                "北宋经济文化高度发展，但边防压力与冗官冗费问题突出。", "[\"宋太祖\",\"王安石\",\"苏轼\"]");
        insert(18, "南宋", "1127", "1279", "偏安江南，经济重心南移完成。", "临安",
                "[\"赵构建立南宋\",\"岳飞抗金\",\"海上贸易繁荣\",\"崖山之战\"]",
                "南宋经济文化继续发展，最终被元朝统一。", "[\"宋高宗\",\"岳飞\",\"文天祥\"]");
        insert(19, "元", "1271", "1368", "疆域辽阔，行省制与民族交融。", "大都",
                "[\"忽必烈建立元朝\",\"灭南宋统一\",\"实行行省制\",\"红巾军起义\"]",
                "元朝统一多民族国家，行省制影响后世。", "[\"忽必烈\",\"马可·波罗\"]");
        insert(20, "明", "1368", "1644", "君主专制强化，郑和下西洋与商品经济发展。", "北京",
                "[\"朱元璋建立明朝\",\"郑和下西洋\",\"戚继光抗倭\",\"李自成攻入北京\"]",
                "明朝前期国力强盛，后期政治腐败与财政危机加剧。", "[\"明太祖\",\"郑和\",\"戚继光\"]");
        insert(21, "清", "1636", "1912", "统一多民族国家巩固，闭关与近代转型。", "北京",
                "[\"皇太极改国号为清\",\"康乾盛世\",\"闭关锁国\",\"辛亥革命\"]",
                "清朝奠定现代中国疆域基础，也在近代化浪潮中被迫转型。", "[\"康熙\",\"乾隆\",\"林则徐\"]");
        jdbcTemplate.queryForObject("select setval(pg_get_serial_sequence('timeline_periods','id'), (select max(id) from timeline_periods))", Long.class);
        jdbcTemplate.update("""
                update historical_maps
                set period_id = (select id from timeline_periods where name = '北宋' limit 1)
                where id = 1 and period_id is null
                """);
        log.info("Demo timeline extended to 21 periods");
    }

    private void insert(int order, String name, String start, String end, String summary, String capital,
                        String events, String influence, String people) {
        jdbcTemplate.update("""
                insert into timeline_periods
                    (name, start_label, end_label, period_order, summary, capital, key_events, influence, people)
                values (?, ?, ?, ?, ?, ?, cast(? as jsonb), ?, cast(? as jsonb))
                on conflict (period_order) do nothing
                """, name, start, end, order, summary, capital, events, influence, people);
    }
}