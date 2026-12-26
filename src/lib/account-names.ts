// 2026-11-03: the accounting trainers keep Korean account names as internal keys;
// non-Korean pages show these English labels instead (impeccable harden: i18n leak).
export const ACCOUNT_EN: Record<string, string> = {
  '현금': 'Cash', '매출채권': 'Accounts receivable', '재고자산': 'Inventory', '유형자산': 'Property, plant & equipment',
  '감가상각누계액': 'Accumulated depreciation', '선급비용': 'Prepaid expenses', '미수수익': 'Accrued revenue',
  '매입채무': 'Accounts payable', '선수금': 'Unearned revenue', '차입금': 'Borrowings', '사채': 'Bonds payable',
  '자본금': 'Share capital', '이익잉여금': 'Retained earnings', '매출': 'Sales revenue', '매출원가': 'Cost of goods sold',
  '급여': 'Salaries expense', '감가상각비': 'Depreciation expense', '이자비용': 'Interest expense',
  '법인세비용': 'Income tax expense', '배당금': 'Dividends',
};
export const ACCOUNT_I18N: Record<'ja' | 'zh' | 'fr' | 'es', Record<string, string>> = {
  ja: { "현금": "現金", "매출채권": "売掛金", "재고자산": "棚卸資産", "유형자산": "有形固定資産", "감가상각누계액": "減価償却累計額", "선급비용": "前払費用", "미수수익": "未収収益", "매입채무": "買掛金", "선수금": "前受金", "차입금": "借入金", "사채": "社債", "자본금": "資本金", "이익잉여금": "利益剰余金", "매출": "売上高", "매출원가": "売上原価", "급여": "給与", "감가상각비": "減価償却費", "이자비용": "支払利息", "법인세비용": "法人税等", "배당금": "配当金" },
  zh: { "현금": "现金", "매출채권": "应收账款", "재고자산": "存货", "유형자산": "固定资产", "감가상각누계액": "累计折旧", "선급비용": "预付费用", "미수수익": "应收收益", "매입채무": "应付账款", "선수금": "预收账款", "차입금": "借款", "사채": "应付债券", "자본금": "股本", "이익잉여금": "留存收益", "매출": "营业收入", "매출원가": "销售成本", "급여": "工资费用", "감가상각비": "折旧费用", "이자비용": "利息费用", "법인세비용": "所得税费用", "배당금": "股利" },
  fr: { "현금": "Trésorerie", "매출채권": "Créances clients", "재고자산": "Stocks", "유형자산": "Immobilisations corporelles", "감가상각누계액": "Amortissements cumulés", "선급비용": "Charges constatées d’avance", "미수수익": "Produits à recevoir", "매입채무": "Dettes fournisseurs", "선수금": "Avances reçues des clients", "차입금": "Emprunts", "사채": "Emprunts obligataires", "자본금": "Capital social", "이익잉여금": "Réserves (bénéfices non distribués)", "매출": "Chiffre d’affaires", "매출원가": "Coût des ventes", "급여": "Salaires", "감가상각비": "Dotations aux amortissements", "이자비용": "Charges d’intérêts", "법인세비용": "Impôt sur les sociétés", "배당금": "Dividendes" },
  es: { "현금": "Caja y bancos", "매출채권": "Clientes (cuentas por cobrar)", "재고자산": "Existencias", "유형자산": "Inmovilizado material", "감가상각누계액": "Amortización acumulada", "선급비용": "Gastos anticipados", "미수수익": "Ingresos devengados", "매입채무": "Proveedores (cuentas por pagar)", "선수금": "Anticipos de clientes", "차입금": "Préstamos", "사채": "Obligaciones y bonos", "자본금": "Capital social", "이익잉여금": "Reservas (beneficios no distribuidos)", "매출": "Ventas", "매출원가": "Coste de ventas", "급여": "Sueldos y salarios", "감가상각비": "Gasto por amortización", "이자비용": "Gastos financieros (intereses)", "법인세비용": "Impuesto sobre sociedades", "배당금": "Dividendos" },
};
export const accountLabel = (key: string, locale: string): string => {
  if (locale === 'ko') return key;
  const own = (ACCOUNT_I18N as Record<string, Record<string, string>>)[locale]?.[key];
  return own ?? ACCOUNT_EN[key] ?? key;
};
