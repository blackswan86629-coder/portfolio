#!/usr/bin/env python
"""Generate a comparison PDF for three Metoak camera modules."""

from fpdf import FPDF

FONT_PATH = r"C:\Windows\Fonts\simhei.ttf"
OUTPUT = r"D:\Portfolio\元橡科技三款单目模组规格对比.pdf"


class ModuleSpecPDF(FPDF):
    def __init__(self):
        super().__init__(orientation="L", format="A4")  # landscape
        self.add_font("hei", "", FONT_PATH, uni=True)
        self.add_font("hei", "B", r"C:\Windows\Fonts\msyhbd.ttc", uni=True)
        self.set_auto_page_break(auto=True, margin=15)

    def header(self):
        if self.page_no() > 1:
            self.set_font("hei", "", 8)
            self.set_text_color(120, 120, 120)
            self.cell(0, 6, "元橡科技 — 三款单目模组规格横向对比", align="L")
            self.cell(0, 6, f"第 {self.page_no()} 页", align="R", new_x="LMARGIN", new_y="NEXT")
            self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
            self.ln(4)

    def footer(self):
        self.set_y(-12)
        self.set_font("hei", "", 7)
        self.set_text_color(150, 150, 150)
        self.cell(0, 8, "元橡科技（北京）有限公司  |  www.metoak.com  |  对外技术交流用", align="C")

    def section_title(self, title):
        self.set_font("hei", "B", 13)
        self.set_text_color(25, 60, 120)
        self.set_fill_color(235, 240, 250)
        self.cell(0, 10, f"  {title}", fill=True, new_x="LMARGIN", new_y="NEXT")
        self.ln(3)

    def table(self, headers, rows, col_widths=None):
        """Draw a table with headers and rows."""
        page_w = self.w - self.l_margin - self.r_margin
        if col_widths is None:
            n = len(headers)
            col_widths = [page_w / n] * n

        # Header row
        self.set_font("hei", "B", 9)
        self.set_fill_color(45, 75, 130)
        self.set_text_color(255, 255, 255)
        for i, h in enumerate(headers):
            self.cell(col_widths[i], 8, h, border=1, fill=True, align="C")
        self.ln()

        # Data rows
        self.set_font("hei", "", 8.5)
        fill = False
        for row in rows:
            # Calculate max height needed
            max_lines = 1
            for i, cell_text in enumerate(row):
                # rough line count
                w = col_widths[i] - 2
                lines = max(1, int(self.get_string_width(cell_text) / w) + 1)
                max_lines = max(max_lines, lines)
            rh = max(7, max_lines * 5)

            # Check page break
            if self.get_y() + rh > self.h - 20:
                self.add_page()
                # Re-draw header
                self.set_font("hei", "B", 9)
                self.set_fill_color(45, 75, 130)
                self.set_text_color(255, 255, 255)
                for i, h in enumerate(headers):
                    self.cell(col_widths[i], 8, h, border=1, fill=True, align="C")
                self.ln()
                self.set_font("hei", "", 8.5)
                fill = False

            if fill:
                self.set_fill_color(245, 247, 252)
            else:
                self.set_fill_color(255, 255, 255)
            self.set_text_color(30, 30, 30)

            y_start = self.get_y()
            x_start = self.l_margin
            max_y = y_start

            for i, cell_text in enumerate(row):
                x = x_start + sum(col_widths[:i])
                self.set_xy(x, y_start)
                # Use multi_cell for wrapping
                self.multi_cell(col_widths[i], 6, cell_text, border=0, fill=fill, align="L")
                max_y = max(max_y, self.get_y())

            # Draw borders
            for i in range(len(row)):
                x = x_start + sum(col_widths[:i])
                self.rect(x, y_start, col_widths[i], max_y - y_start)

            self.set_y(max_y)
            fill = not fill

        self.ln(4)


def build_pdf():
    pdf = ModuleSpecPDF()

    # ── Cover page ──
    pdf.add_page()
    pdf.ln(40)
    pdf.set_font("hei", "B", 28)
    pdf.set_text_color(25, 60, 120)
    pdf.cell(0, 16, "元橡科技", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(4)
    pdf.set_font("hei", "B", 20)
    pdf.set_text_color(50, 50, 50)
    pdf.cell(0, 12, "三款单目模组规格横向对比", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(8)
    pdf.set_draw_color(25, 60, 120)
    pdf.set_line_width(0.8)
    cx = pdf.w / 2
    pdf.line(cx - 60, pdf.get_y(), cx + 60, pdf.get_y())
    pdf.ln(12)

    pdf.set_font("hei", "", 12)
    pdf.set_text_color(80, 80, 80)
    for line in [
        "1M 单目 MIPI (SC132GS)  |  2M (OX03C10)  |  8M (OX08B40)",
        "",
        "Metoak Technology (Beijing) Co., Ltd.",
        "www.metoak.com",
        "",
        "2026年3月",
    ]:
        pdf.cell(0, 8, line, align="C", new_x="LMARGIN", new_y="NEXT")

    # ── 1. Basic Info ──
    pdf.add_page()
    pdf.section_title("一、基本信息")
    pdf.table(
        ["项目", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["产品型号", "DCGN0-M1-01 / M1-02", "DCGN1-M2-02", "—"],
            ["核心器件", "SC132GS", "OX03C10", "OX08B40"],
            ["产品定位", "嵌入式视觉 / 前端感知", "机器人视觉 / 通用采集", "车载前视感知"],
            ["适用场景", "嵌入式视觉终端", "机器人、仓储物流、低速无人平台", "前视感知、远距离目标检测"],
            ["传感器像素", "1.3MP", "2MP", "8MP"],
            ["像面尺寸", '1/4"', '1/2.6"', '1/1.73"'],
        ],
        [50, 57, 57, 57],
    )

    # ── 2. Sensor ──
    pdf.section_title("二、图像传感器参数")
    pdf.table(
        ["参数", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["CMOS 型号", "SC132GS", "OX03C10", "OX08B40"],
            ["分辨率", "1280H × 1080V", "1920H × 1280V", "3840H × 2160V"],
            ["像元尺寸", "2.7 μm", "3.0 μm", "2.1 μm"],
            ["色彩矩阵", "RGGB", "RGGB", "RGGB"],
            ["快门类型", "—", "—", "卷帘快门"],
            ["HDR", "支持（高动态范围）", "100 dB+", "≥ 120 dB"],
            ["信噪比 S/N", "—", "41.6 dB", "42 dB"],
            ["最大帧率", "—", "1920×1280 @ 60fps (10bit)", "3840×2160 @ 36fps"],
            ["ISP", "无", "无", "无"],
        ],
        [40, 53, 60, 60],
    )

    # ── 3. Lens ──
    pdf.section_title("三、镜头参数")
    pdf.table(
        ["参数", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["有效焦距 EFL", "—", "3.021 ± 5% mm", "5.07 ± 5% mm"],
            ["水平视场角 HFOV", "106.2° ± 3°", "118.54° ± 3°", "121° ± 3°"],
            ["垂直视场角 VFOV", "88.8° ± 2°", "75.13° ± 2°", "55° ± 3°"],
            ["光学总长 TTL", "—", "22.55 ± 0.20 mm", "27.15 mm"],
            ["光圈 F", "—", "1.80 ± 5%", "1.6 ± 5%"],
            ["镜头构成", "6G", "6G + IRF", "4G2GM（含2片非球面）"],
            ["IR Cut 范围", "—", "410±10 / 700±10 nm", "430±7 / 700±10 nm"],
        ],
        [40, 53, 60, 60],
    )

    # ── 4. Electrical ──
    pdf.add_page()
    pdf.section_title("四、电气与接口参数")
    pdf.table(
        ["参数", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["接口类型", "MIPI", "GMSL（96717F）", "串行器（MAX96717）"],
            ["数据格式", "RAW 10", "RAW 12", "—"],
            ["传输方式", "外触发曝光", "外触发曝光", "外触发曝光"],
            ["供电电压", "5V ± 10%", "—", "7 ~ 16 VDC"],
            ["功耗", "—", "—", "< 2W"],
            ["I2C 配置", "有（地址 TBD）", "—", "—"],
            ["EEPROM", "内置", "—", "—"],
            ["IMU", "选配", "—", "—"],
        ],
        [40, 53, 60, 60],
    )

    # ── 5. Structure & Environment ──
    pdf.section_title("五、结构与环境参数")
    pdf.table(
        ["参数", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["外形尺寸", "TBD", "TBD", "25 × 25 × 37.5 mm"],
            ["工作温度", "-10℃ ~ 65℃", "-40℃ ~ 105℃", "-40℃ ~ +85℃"],
            ["存储温度", "—", "—", "-40℃ ~ +95℃"],
            ["防护等级", "无防护", "IP67（镜头局部）", "IP67"],
            ["环保认证", "ROHS", "ROHS", "ROHS"],
        ],
        [40, 53, 60, 60],
    )

    # ── 6. Pin definition (1M only) ──
    pdf.section_title("六、1M 模组 Pin 脚定义（28Pin）")
    pdf.table(
        ["Pin", "信号", "描述", "电平"],
        [
            ["1", "SDA", "I2C 数据", "1.8V"],
            ["2", "SCL", "I2C 时钟", "1.8V"],
            ["3", "GND", "地参考", "0V"],
            ["4", "FSYNC", "同步触发", "1.8V"],
            ["5", "RESET_N", "复位控制（低有效）", "1.8V"],
            ["6", "GND", "地参考", "0V"],
            ["7", "IO_MC_N", "MIPI 时钟 N", "MIPI"],
            ["8", "IO_MC_P", "MIPI 时钟 P", "MIPI"],
            ["9", "GND", "地参考", "0V"],
            ["10", "MCLK", "参考时钟", "1.8V"],
            ["11", "GND", "地参考", "0V"],
            ["12", "IO_MD0_N", "MIPI 数据0 N", "MIPI"],
            ["13", "IO_MD0_P", "MIPI 数据0 P", "MIPI"],
            ["14", "IO_MD1_N", "MIPI 数据1 N", "MIPI"],
            ["15", "IO_MD1_P", "MIPI 数据1 P", "MIPI"],
            ["16~19", "NC", "预留", "—"],
            ["20", "GND", "地参考", "0V"],
            ["21, 23", "VCC_5V0", "5V 电源", "5V ± 10%"],
            ["22, 24~28", "NC", "预留 / 固定脚", "—"],
        ],
        [30, 35, 55, 30],
    )

    # ── 7. Summary ──
    pdf.add_page()
    pdf.section_title("七、关键差异总结与选型建议")
    pdf.table(
        ["对比维度", "1M (SC132GS)", "2M (OX03C10)", "8M (OX08B40)"],
        [
            ["分辨率", "入门级 1.3MP，成本最低", "中等 2MP，性价比均衡", "最高 8MP，远距离/小目标最优"],
            ["视场角特点", "HFOV 106° / VFOV 89°\n画面最\"方\"", "HFOV 119° / VFOV 75°\n中等比例", "HFOV 121° / VFOV 55°\n画面最\"宽扁\""],
            ["接口类型", "MIPI（轻量级）", "GMSL（车载级）", "GMSL（车载级）"],
            ["温度范围", "-10~65℃（温和环境）", "-40~105℃（车规最宽）", "-40~85℃（车规级）"],
            ["防护等级", "无防护", "IP67", "IP67"],
            ["扩展功能", "EEPROM + IMU选配", "—", "—"],
            ["供电", "5V", "—", "7~16VDC"],
            ["HDR", "支持", "100 dB+", "≥ 120 dB（最强）"],
        ],
        [38, 57, 57, 57],
    )

    pdf.ln(6)
    pdf.set_font("hei", "B", 11)
    pdf.set_text_color(25, 60, 120)
    pdf.cell(0, 8, "选型建议", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("hei", "", 9.5)
    pdf.set_text_color(40, 40, 40)
    suggestions = [
        "• 1M (SC132GS)：成本敏感、室内/温和环境的嵌入式视觉终端，MIPI 接口最轻量，适合入门级方案。",
        "• 2M (OX03C10)：机器人/低速无人平台首选，GMSL 车载接口 + IP67 + 最宽温度范围（-40~105℃）。",
        "• 8M (OX08B40)：车载前视 ADAS 感知方案，8MP 高分辨率远距离探测，HDR ≥120dB，适合高精度前视系统。",
    ]
    for s in suggestions:
        pdf.multi_cell(0, 7, s, new_x="LMARGIN", new_y="NEXT")
        pdf.ln(2)

    pdf.output(OUTPUT)
    print(f"PDF saved to: {OUTPUT}")


if __name__ == "__main__":
    build_pdf()
