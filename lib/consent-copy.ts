/* Cookie 横幅与 /cookie-policy 的三语文案。
   只用单引号包裹、正文不写缩写，方便三语键一一对应（tests/consent.test.ts 会逐个检查非空）。
   政策页只写站内真实发生的事；企业还没确认的口径明写「待确认」，不猜。 */

import {PURPOSE_ORDER, type ConsentPurposes} from './consent'
import type {SiteLocale} from './locale'

export type ConsentCopyKey =
  | 'title'
  | 'body'
  | 'accept'
  | 'configure'
  | 'save'
  | 'close'
  | 'close_hint'
  | 'privacy'
  | 'policy'
  | 'settings'
  | 'purpose_title'
  | 'purpose_hint'
  | 'p_analytics_t'
  | 'p_analytics_d'
  | 'p_ads_t'
  | 'p_ads_d'
  | 'p_ap_t'
  | 'p_ap_d'
  | 'p_au_t'
  | 'p_au_d'
  | 'policy_title'
  | 'policy_intro'
  | 's_first_t'
  | 's_first_b'
  | 's_before_t'
  | 's_before_b'
  | 's_after_t'
  | 's_after_b'
  | 's_keep_t'
  | 's_keep_b'
  | 's_change_t'
  | 's_change_b'
  | 's_open_t'
  | 's_open_b'

export type ConsentCopy = Record<ConsentCopyKey, string>

export const CONSENT_COPY: Record<SiteLocale, ConsentCopy> = {
  zh: {
    title: 'Cookie 使用说明',
    body: '我们使用 Cookie 和类似技术来运行本站、分析访问情况，并按你的选择决定是否投放广告。详见《隐私政策》与《Cookie 政策》。',
    accept: '全部接受',
    configure: '设置',
    save: '保存偏好',
    close: '关闭',
    close_hint: '直接关闭等同于全部拒绝',
    privacy: '隐私政策',
    policy: 'Cookie 政策',
    settings: 'Cookie 设置',
    purpose_title: '用途',
    purpose_hint: '没有勾选的用途不会加载任何第三方脚本。',
    p_analytics_t: '网站分析',
    p_analytics_d: '统计哪些页面被访问，帮助我们改进产品资料与内容。',
    p_ads_t: '广告',
    p_ads_d: '让 Google Ads 能衡量投放效果，并向访问过本站的人再触达。',
    p_ap_t: '广告个性化',
    p_ap_d: '根据访问记录决定给这个人展示哪些广告。',
    p_au_t: '用户数据',
    p_au_d: '把在本站收集的信息（设备、访问行为）传给广告平台用于投放与衡量。',
    policy_title: 'Cookie 政策',
    policy_intro: '这一页只讲事实上发生了什么：浏览器里存了什么、什么时候才会加载第三方、能存多久，以及怎么改回来。',
    s_first_t: '本站自己存进浏览器的两条记录',
    s_first_b: 'ic_site_locale 记住你选择的界面语言（中文、英文、越南语），保存一年。ic_consent 记住下面四个开关的选择，同样保存一年。自建访问统计用 sessionStorage 里的一个会话标识，关掉标签页就消失，不写 Cookie。',
    s_before_t: '你做出选择之前，页面不含任何 Google 脚本',
    s_before_b: '横幅还在的时候，源码里没有 Google Tag Manager，也没有 gtag.js。至少打开一项用途，脚本才会被加入页面。如果后台的两个投放账号 ID 都留空，横幅根本不会出现，也不会向第三方发出任何请求。',
    s_after_t: '同意之后加载什么、Google 会收到什么',
    s_after_b: '同意后加载后台配置的 Google Tag Manager 容器与 gtag.js。四个开关一一对应 Google Consent Mode v2 的 analytics_storage、ad_storage、ad_personalization、ad_user_data，按 granted 或 denied 上报。',
    s_keep_t: '你的选择保存多久',
    s_keep_b: '一年。到期后重新询问；本站调整用途清单时也会让旧选择失效，再来问一次。',
    s_change_t: '随时怎么改',
    s_change_b: '页脚的「Cookie 设置」会重新打开面板；也可以直接在浏览器里删除 ic_consent，下一次访问会重新询问。',
    s_open_t: '待企业确认的信息',
    s_open_b: '本站运营主体名称、向境外传输数据的法律依据、服务器日志保留期限，需要业务方给出正式口径。确认之前本页留空说明，不做推测。',
  },
  en: {
    title: 'About cookies',
    body: 'We use cookies and similar technologies to run this site, analyse traffic, and decide - based on your choice - whether ads are served. Read the Privacy Policy and the Cookie Policy.',
    accept: 'Accept all',
    configure: 'Configure',
    save: 'Save preferences',
    close: 'Close',
    close_hint: 'Closing without choosing means rejecting everything',
    privacy: 'Privacy Policy',
    policy: 'Cookie Policy',
    settings: 'Cookie settings',
    purpose_title: 'Purposes',
    purpose_hint: 'A purpose you do not select loads no third-party script at all.',
    p_analytics_t: 'Website analytics',
    p_analytics_d: 'Counts which pages are visited, so we can improve our product information.',
    p_ads_t: 'Advertising',
    p_ads_d: 'Lets Google Ads measure campaigns and reach people who visited this site.',
    p_ap_t: 'Ad personalization',
    p_ap_d: 'Uses visit history to decide which ads this person is shown.',
    p_au_t: 'User data',
    p_au_d: 'Sends information collected on this site (device, browsing behaviour) to the ad platform.',
    policy_title: 'Cookie Policy',
    policy_intro: 'This page lists only what actually happens here: what your browser stores, when a third party is loaded, for how long, and how to change it.',
    s_first_t: 'The two records this site stores in your browser',
    s_first_b: 'ic_site_locale remembers the interface language you picked (Chinese, English or Vietnamese) for one year. ic_consent remembers the four switches below, also for one year. Our own page counter uses a session id kept in sessionStorage: it disappears when the tabs close and never writes a cookie.',
    s_before_t: 'Nothing from Google is on the page before you choose',
    s_before_b: 'While the banner is open, the page source contains neither Google Tag Manager nor gtag.js. Those scripts are added only after at least one purpose is switched on. If both tag ids in our site settings are left empty, the banner never appears and no third-party request is made at all.',
    s_after_t: 'What loads after you accept, and what Google receives',
    s_after_b: 'Accepting loads the Google Tag Manager container and gtag.js configured in our site settings. The four switches map one to one onto Google Consent Mode v2 signals: analytics_storage, ad_storage, ad_personalization and ad_user_data, each reported as granted or denied.',
    s_keep_t: 'How long we keep your choice',
    s_keep_b: 'One year. We ask again when it expires, and immediately if we change the list of purposes.',
    s_change_t: 'Changing your mind',
    s_change_b: 'The Cookie settings link in the footer reopens the panel at any time. You can also delete the ic_consent cookie in your browser; the next visit then asks again.',
    s_open_t: 'Still to be confirmed',
    s_open_b: 'The legal entity operating this website, the lawful basis for transferring data outside the region, and the retention period for server logs are pending an official decision from the business. Until then this page states that they are open rather than guessing.',
  },
  vi: {
    title: 'Về cookie',
    body: 'Chúng tôi sử dụng cookie và công nghệ tương tự để vận hành trang, phân tích lượt truy cập và - theo lựa chọn của bạn - quyết định có hiển thị quảng cáo hay không. Xem Chính sách quyền riêng tư và Chính sách cookie.',
    accept: 'Chấp nhận tất cả',
    configure: 'Tùy chỉnh',
    save: 'Lưu lựa chọn',
    close: 'Đóng',
    close_hint: 'Đóng mà không chọn gì nghĩa là từ chối tất cả',
    privacy: 'Chính sách quyền riêng tư',
    policy: 'Chính sách cookie',
    settings: 'Cài đặt cookie',
    purpose_title: 'Mục đích',
    purpose_hint: 'Mục đích bạn không chọn sẽ không tải bất kỳ script bên thứ ba nào.',
    p_analytics_t: 'Phân tích trang web',
    p_analytics_d: 'Đếm trang nào được truy cập để chúng tôi cải thiện tài liệu sản phẩm.',
    p_ads_t: 'Quảng cáo',
    p_ads_d: 'Giúp Google Ads đo hiệu quả chiến dịch và tiếp cận lại người đã xem trang này.',
    p_ap_t: 'Cá nhân hóa quảng cáo',
    p_ap_d: 'Dựa vào lịch sử truy cập để quyết định quảng cáo nào hiển thị cho người này.',
    p_au_t: 'Dữ liệu người dùng',
    p_au_d: 'Gửi thông tin thu thập trên trang (thiết bị, hành vi truy cập) cho nền tảng quảng cáo.',
    policy_title: 'Chính sách cookie',
    policy_intro: 'Trang này chỉ liệt kê những gì thực sự xảy ra: trình duyệt của bạn lưu gì, khi nào bên thứ ba được tải, lưu bao lâu và cách thay đổi.',
    s_first_t: 'Hai bản ghi mà trang này lưu trong trình duyệt',
    s_first_b: 'ic_site_locale nhớ ngôn ngữ giao diện bạn chọn (Trung, Anh hoặc Việt) trong một năm. ic_consent nhớ bốn công tắc bên dưới, cũng trong một năm. Bộ đếm truy cập của chúng tôi dùng một mã phiên trong sessionStorage: biến mất khi đóng tab và không bao giờ ghi cookie.',
    s_before_t: 'Chưa chọn thì trên trang không có script của Google',
    s_before_b: 'Khi banner còn hiển thị, mã nguồn trang không chứa Google Tag Manager cũng như gtag.js. Hai script này chỉ được thêm sau khi bạn bật ít nhất một mục đích. Nếu cả hai mã định danh trong cấu hình trang để trống, banner sẽ không xuất hiện và không có yêu cầu nào gửi tới bên thứ ba.',
    s_after_t: 'Sau khi chấp nhận thì tải gì và Google nhận được gì',
    s_after_b: 'Sau khi chấp nhận, container Google Tag Manager và gtag.js đã cấu hình sẽ được tải. Bốn công tắc tương ứng một-một với tín hiệu Google Consent Mode v2: analytics_storage, ad_storage, ad_personalization và ad_user_data, báo về là granted hoặc denied.',
    s_keep_t: 'Lựa chọn của bạn được giữ bao lâu',
    s_keep_b: 'Một năm. Hết hạn chúng tôi hỏi lại; nếu danh sách mục đích thay đổi, lựa chọn cũ cũng mất hiệu lực và chúng tôi hỏi lại.',
    s_change_t: 'Đổi ý bất cứ lúc nào',
    s_change_b: 'Liên kết Cài đặt cookie ở chân trang mở lại bảng chọn bất cứ khi nào. Bạn cũng có thể xóa cookie ic_consent trong trình duyệt; lần truy cập kế tiếp sẽ hỏi lại.',
    s_open_t: 'Còn chờ doanh nghiệp xác nhận',
    s_open_b: 'Tên pháp nhân vận hành website, căn cứ pháp lý cho việc truyền dữ liệu ra ngoài khu vực và thời gian lưu nhật ký máy chủ cần quyết định chính thức từ phía doanh nghiệp. Trong thời gian đó trang này ghi rõ là còn chờ, không tự suy đoán.',
  },
}

export function consentCopy(locale: SiteLocale): ConsentCopy {
  return CONSENT_COPY[locale]
}

const PURPOSE_TEXT: Record<keyof ConsentPurposes, {t: ConsentCopyKey; d: ConsentCopyKey}> = {
  analytics: {t: 'p_analytics_t', d: 'p_analytics_d'},
  ads: {t: 'p_ads_t', d: 'p_ads_d'},
  adPersonalization: {t: 'p_ap_t', d: 'p_ap_d'},
  adUserData: {t: 'p_au_t', d: 'p_au_d'},
}

/** 设置面板的四行：顺序跟着 lib/consent.ts 的 PURPOSE_ORDER，避免两处各写一遍。 */
export function purposeRows(
  locale: SiteLocale,
): Array<{key: keyof ConsentPurposes; title: string; description: string}> {
  const copy = CONSENT_COPY[locale]
  return PURPOSE_ORDER.map(({key}) => ({
    key,
    title: copy[PURPOSE_TEXT[key].t],
    description: copy[PURPOSE_TEXT[key].d],
  }))
}

type PolicySectionKey = 's_first' | 's_before' | 's_after' | 's_keep' | 's_change' | 's_open'

const POLICY_SECTIONS: PolicySectionKey[] = ['s_first', 's_before', 's_after', 's_keep', 's_change', 's_open']

export function cookiePolicySections(locale: SiteLocale): Array<{title: string; body: string}> {
  const copy = CONSENT_COPY[locale]
  return POLICY_SECTIONS.map(key => ({title: copy[`${key}_t`], body: copy[`${key}_b`]}))
}
