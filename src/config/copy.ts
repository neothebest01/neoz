export type Locale = "en" | "vi";
export type Localized = Record<Locale, string>;

export const sections = ["home", "about", "projects", "contact"] as const;
export type Section = typeof sections[number];

export const copy = {
  en: {
    nav: { home: "Home", about: "About", projects: "Projects", contact: "Contact" },
    menu: "Navigation", open: "Open menu", close: "Close menu", skip: "Skip to content",
    performance: "Performance mode", heroLabel: "Personal website", greeting: "Hi, I’m",
    role: "Developer & Digital Creator.", description: "Exploring the digital world through code, creativity, and technology. Building experiences beyond the ordinary.",
    explore: "Explore projects", aboutCta: "About me", scroll: "Scroll to explore", figure: "Black hole simulation",
    identity: "Identity", about: "About me.", location: "Location", languages: "Languages", interests: "Interests", stack: "Technology stack",
    now: "What I’m working on",
    development: "Development", projects: "Selected projects.", code: "Source", demo: "Live demo",
    statuses: { development: "In development", active: "Active", completed: "Completed", archived: "Archived" },
    communication: "Communication", contact: "Let’s connect.", contactText: "Have something in mind? Feel free to reach out.",
    emptyContact: "Contact links will appear here when available.", copy: "Copy", copied: "Copied to clipboard.",
    copyFailed: "Clipboard unavailable. Select and copy the value manually.",
    copyright: "All rights reserved.", top: "Back to top",
    presence: "Discord presence", connecting: "Connecting…", reconnecting: "Connection interrupted. Reconnecting…",
    unavailable: "Presence temporarily unavailable.", playing: "Playing", listening: "Listening",
    discordStatuses: { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" },
    music: "Music player", play: "Play", pause: "Pause", previous: "Previous track", next: "Next track",
    mute: "Mute", unmute: "Unmute", volume: "Volume", progress: "Playback progress", audioError: "This track could not be played.",
    activity: "Activity", noActivity: "No activity available.", loading: "Initializing system…",
  },
  vi: {
    nav: { home: "Trang chủ", about: "Giới thiệu", projects: "Dự án", contact: "Liên hệ" },
    menu: "Điều hướng", open: "Mở menu", close: "Đóng menu", skip: "Chuyển đến nội dung",
    performance: "Chế độ hiệu năng", heroLabel: "Website cá nhân", greeting: "Chào, mình là",
    role: "Lập trình viên & nhà sáng tạo số.", description: "Khám phá thế giới số qua lập trình, sáng tạo và công nghệ. Xây dựng những trải nghiệm khác biệt.",
    explore: "Khám phá dự án", aboutCta: "Giới thiệu", scroll: "Cuộn để khám phá", figure: "Mô phỏng hố đen",
    identity: "Danh tính", about: "Về mình.", location: "Vị trí", languages: "Ngôn ngữ", interests: "Sở thích", stack: "Công nghệ",
    now: "Đang làm gì?",
    development: "Phát triển", projects: "Dự án tiêu biểu.", code: "Mã nguồn", demo: "Bản dùng thử",
    statuses: { development: "Đang phát triển", active: "Đang hoạt động", completed: "Hoàn thành", archived: "Đã lưu trữ" },
    communication: "Kết nối", contact: "Cùng kết nối.", contactText: "Bạn có ý tưởng muốn chia sẻ? Hãy liên hệ với mình.",
    emptyContact: "Các liên kết liên hệ sẽ xuất hiện tại đây khi có sẵn.", copy: "Sao chép", copied: "Đã sao chép.",
    copyFailed: "Không thể truy cập bộ nhớ tạm. Hãy chọn và sao chép thủ công.",
    copyright: "Bảo lưu mọi quyền.", top: "Về đầu trang",
    presence: "Trạng thái Discord", connecting: "Đang kết nối…", reconnecting: "Mất kết nối. Đang thử lại…",
    unavailable: "Trạng thái hiện không khả dụng.", playing: "Đang chơi", listening: "Đang nghe",
    discordStatuses: { online: "Trực tuyến", idle: "Vắng mặt", dnd: "Không làm phiền", offline: "Ngoại tuyến" },
    music: "Trình phát nhạc", play: "Phát", pause: "Tạm dừng", previous: "Bài trước", next: "Bài tiếp theo",
    mute: "Tắt tiếng", unmute: "Bật tiếng", volume: "Âm lượng", progress: "Tiến độ phát", audioError: "Không thể phát bài này.",
    activity: "Hoạt động", noActivity: "Chưa có hoạt động.", loading: "Đang khởi tạo…",
  },
} as const;
