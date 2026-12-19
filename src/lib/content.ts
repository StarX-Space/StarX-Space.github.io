export const locales = {
  en: {
    path: "/", language: "en", switchTo: "中文", other: "zh",
    title: "StarX | Open-source software for satellite operations",
    description: "StarX is developing open-source tools for satellite operators to decode telemetry, connect existing systems, and review mission events.",
    nav: ["Software","Open source","Company"], navigation: "Main navigation", skip: "Skip to software", back: "Back to top",
    headline: ["Open source for","satellite missions"], explore: "Explore software",
    pause: "Pause animation", resume: "Resume animation",
    products: "Mission software", status: "In design",
    community: "Build with us",
    invite: "What makes a satellite pass hard to review? Share a question or a small synthetic example to help shape the tools.",
    contribute: "Share a use case", source: "View on GitHub", caution: "GitHub issues are public. Keep mission data and credentials private.",
    about: "About StarX", mission: "StarX is building open-source software for satellite operations. We want mission teams to share tools while keeping control of their data and infrastructure.",
    contact: "Discuss a pilot", public: "Public discussion on GitHub", credits: "Artwork credits",
    graphic: "The globe and its connections are illustrative. They represent no specific sites or service coverage.",
    attribution: "Earth texture by", modifications: "Sphere projection, lighting and colors adapted by StarX.",
  },
  zh: {
    path: "/zh/", language: "zh-CN", switchTo: "English", other: "en",
    title: "StarX | 开源卫星测控软件",
    description: "StarX 正在为卫星运营团队开发开源测控工具，支持本地解码遥测、接入现有系统与复盘任务。",
    nav: ["产品","开源社区","公司"], navigation:"主导航", skip:"跳至产品", back:"返回顶部",
    headline: ["为卫星任务打造的","开源测控软件"], explore: "探索产品",
    pause: "暂停动画", resume: "继续动画",
    products: "任务软件", status: "设计阶段",
    community: "参与开源社区",
    invite: "复盘一次过境时，最难查清的是哪个问题？欢迎分享你的疑问或一小段模拟数据，帮助我们确定工具该怎么做。",
    contribute: "分享使用场景", source: "访问 GitHub", caution: "GitHub 讨论公开可见，请勿上传真实任务数据或凭据。",
    about: "关于 StarX", mission: "StarX 为卫星运营团队开发开源测控软件。我们希望不同团队能共享工具，同时保留对数据和基础设施的控制权。",
    contact: "讨论试点合作", public: "在 GitHub 公开讨论", credits: "插画与署名",
    graphic:"地球上的光点和连线仅为示意，不代表实际站点或服务覆盖范围。",
    attribution:"地球纹理来自", modifications:"StarX 调整了球面投影、光照和色彩。",
  },
} as const
export type Locale = keyof typeof locales

type Product = {
  name: string
  description: Record<Locale, string>
}

export const products = {
  console: {
    name: "StarX Console",
    description: {
      en: "Review spacecraft telemetry, orbital views and ground events on one timeline. Take a recorded pass offline for the next shift.",
      zh: "在同一条时间轴上查看星上遥测、轨道和地面事件，交接班时也能离线复盘一次过境。",
    },
  },
  "mission-api": {
    name: "StarX Mission API",
    description: {
      en: "Query measurements and subscribe to events from your own console or Python notebook through a common interface.",
      zh: "通过统一接口查询遥测、订阅任务事件。团队可以继续使用现有测控台或 Python 笔记本。",
    },
  },
  core: {
    name: "StarX Core",
    description: {
      en: "Decode telemetry locally and compare values, units and quality flags with your existing system, packet by packet.",
      zh: "在本地解码遥测，逐包比对现有系统的读数、单位和质量标记。",
    },
  },
} as const satisfies Record<string, Product>
