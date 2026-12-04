// 이 영역의 한국어 카피에 대한 영어 (i18n/index.ts 참고).
const en: Record<string, string> = {
  // 초안 안내
  "이 문서는 법률 검토를 받기 전의 초안이에요. 정식 출시 전에 검토를 받아 고칠 예정이에요.":
    "This document is a draft that has not yet been legally reviewed. It will be reviewed and revised before the official launch.",

  // 이용약관
  "서비스 이용약관": "Terms of Service",
  "uniconnect를 쓰는 학생단체와 브랜드가 지킬 약속과, 서비스가 맡는 일과 맡지 않는 일을 적었어요.":
    "These terms set out the commitments that student groups and brands using uniconnect must keep, and what the service is and is not responsible for.",
  "목적": "Purpose",
  "운영자": "Operator",
  "운영자: {name}": "Operator: {name}",
  "전화: {phone}": "Phone: {phone}",
  "이메일: {email}": "Email: {email}",
  "서비스에 관한 문의는 위 전화나 이메일, 도움말 센터의 '관리자에게 질문하기'로 받아요.":
    "Inquiries about the service are received at the phone number or email above, or through 'Ask the Administrators' in the Help Center.",
  "이 약관은 uniconnect(이하 '서비스')가 학생단체와 브랜드의 캠퍼스 협찬을 연결하고 그 성과를 보여 주는 서비스를 이용하는 데 필요한 조건과 절차, 회원과 서비스의 권리와 의무를 정해요.":
    "These terms set out the conditions and procedures for using uniconnect (the 'Service'), which connects student groups and brands for campus sponsorships and shows the results, as well as the rights and obligations of members and the Service.",
  "회원과 가입": "Members and Sign-Up",
  "회원은 '협찬 받기'(학생단체)와 '협찬 하기'(브랜드) 두 유형이 있어요.":
    "There are two types of members: 'Receive Sponsorship' (student groups) and 'Give Sponsorship' (brands).",
  "학생단체는 학교 이메일, 브랜드는 회사 이메일로 인증한 뒤 가입할 수 있어요. 개인 메일로는 가입할 수 없어요. 다만 학생단체의 초대를 받은 가게는 사업자 서류를 내고 운영자의 승인을 받아 개인 메일로도 가입할 수 있어요.":
    "Student groups may sign up after verifying a school email address, and brands after verifying a company email address. Personal email addresses cannot be used to sign up. However, a shop invited by a student group signs up with any email address after submitting a business document and being approved by an operator.",
  "만 14세 미만은 가입할 수 없어요.": "Persons under 14 years of age may not sign up.",
  "다른 사람이나 단체, 회사를 사칭하거나 사실과 다른 정보로 가입하면 이용을 제한할 수 있어요.":
    "If a member impersonates another person, group or company, or signs up with false information, the Service may restrict their use.",
  "비밀번호는 회원이 직접 관리하고, 다른 사람에게 알려 주면 안 돼요. 잊었을 때는 가입한 이메일로 인증번호를 받아 새로 정할 수 있어요.":
    "Members are responsible for managing their own passwords and must not share them with others. A member who forgets their password may set a new one using a verification code sent to the email address they signed up with.",
  "서비스가 하는 일": "What the Service Does",
  "학생단체와 브랜드의 소개(리스팅)를 보여 주고 서로 잘 맞는 상대를 추천해요.":
    "It displays the profiles (listings) of student groups and brands and recommends well-matched partners to each other.",
  "협찬 제안을 주고받고, 메시지로 대화할 수 있게 해요.":
    "It enables members to send and receive sponsorship proposals and to communicate by message.",
  "행사 일정을 등록하고, 현장 QR로 참여·쿠폰·방문을 기록해 성과 리포트와 분석을 보여 줘요.":
    "It allows members to register event schedules, records participation, coupons and visits through on-site QR codes, and shows performance reports and analytics.",
  "서비스는 지금 시연용 프로토타입이라 기능이 바뀌거나 잠시 멈출 수 있어요. 큰 변경은 미리 알려 드려요.":
    "The Service is currently a prototype for demonstration, so its features may change or be temporarily suspended. Members will be notified of major changes in advance.",
  "협찬 계약": "Sponsorship Agreements",
  "서비스는 학생단체와 브랜드가 만나도록 돕는 곳이고, 두 회원 사이의 협찬 계약 당사자가 아니에요.":
    "The Service helps student groups and brands connect and is not a party to any sponsorship agreement between two members.",
  "추천 지수와 예상 협찬 가치, ROAS 같은 수치는 참고용 추정치이고 결과를 보장하지 않아요.":
    "Figures such as the recommendation match rate, estimated sponsorship value and ROAS are estimates for reference only and do not guarantee any result.",
  "회원이 지킬 것": "Member Obligations",
  "다른 회원의 개인정보를 허락 없이 모으거나 쓰지 않아요.":
    "Members must not collect or use other members' personal information without permission.",
  "현장 QR이나 기록 기능을 조작해 성과 수치를 부풀리지 않아요.":
    "Members must not manipulate the on-site QR codes or recording features to inflate performance figures.",
  "욕설, 차별, 광고성 도배, 불법적인 내용을 리스팅이나 메시지에 올리지 않아요.":
    "Members must not post abusive language, discriminatory content, advertising spam or unlawful content in listings or messages.",
  "서비스의 정상적인 운영을 방해하는 자동화된 접근이나 과도한 요청을 하지 않아요.":
    "Members must not use automated access or make excessive requests that interfere with the normal operation of the Service.",
  "게시물": "Posted Content",
  "회원이 올린 소개, 포트폴리오, 행사 정보와 메시지의 권리와 책임은 올린 회원에게 있어요. 서비스는 이를 서비스 안에서 보여 주는 데에만 써요. 법령이나 이 약관을 어긴 게시물은 알린 뒤 숨기거나 지울 수 있어요.":
    "The rights to and responsibility for profiles, portfolios, event information and messages posted by a member belong to the member who posted them. The Service uses them only to display them within the Service. Content that violates the law or these terms may be hidden or deleted after notice is given.",
  "이용 제한과 탈퇴": "Restriction of Use and Account Deletion",
  "회원은 언제든 내 정보의 '회원 탈퇴'에서 비밀번호를 한 번 더 입력하고 탈퇴할 수 있어요. 탈퇴하면 계정과 회원이 만든 내용이 바로 지워지고 되살릴 수 없어요.":
    "Members may delete their account at any time from 'Delete Account' in My Info by entering their password once more. Upon deletion, the account and the content the member created are deleted immediately and cannot be restored.",
  "책임의 한계": "Limitation of Liability",
  "약관의 변경과 분쟁": "Changes to the Terms and Disputes",
  "이 약관은 대한민국 법을 따르고, 분쟁은 민사소송법에 따른 관할 법원에서 다뤄요.":
    "These terms are governed by the laws of the Republic of Korea, and disputes will be handled by the court having jurisdiction under the Civil Procedure Act.",

  // 개인정보처리방침
  "개인정보 처리방침": "Privacy Policy",
  "uniconnect가 어떤 개인정보를 왜 받고, 얼마나 보관하며, 어떻게 지우는지 적었어요.":
    "This policy explains what personal information uniconnect collects and why, how long it is kept, and how it is deleted.",
  "처리하는 개인정보와 목적": "Personal Information Processed and Purposes",
  "항목": "Item",
  "보관 기간": "Retention Period",
  "단체명·브랜드명, 분류(업종), 학교, 이메일, 비밀번호(복원할 수 없게 암호화), 약관 동의 시각":
    "Group or brand name, category (industry), school, email address, password (encrypted so that it cannot be recovered), time of agreement to the terms",
  "회원 가입과 로그인, 회원 유형 확인": "Sign-up and login, verification of member type",
  "함께 관리하는 사람(이름, 이메일, 비밀번호(복원할 수 없게 암호화), 2단계 인증 비밀값, 합류한 시각)과 보낸 초대(이름, 이메일, 초대 코드(암호화), 보낸 시각)":
    "Co-admins (name, email, password stored irreversibly, two-step login secret, when they joined) and invitations sent (name, email, invitation code stored irreversibly, when sent)",
  "한 계정을 임원 여러 명이 각자의 이메일과 비밀번호로 함께 쓰기": "Letting several officers use one account, each with their own email and password",
  "대표가 빼거나 탈퇴할 때까지, 초대는 받을 때까지(최대 7일)": "Until the owner removes them or the account is deleted; invitations until taken (7 days at most)",
  "학생회 코드와, 소속 단체가 연결한 학생회와 연결한 시각": "Student council codes, and the councils a club linked to and when",
  "연결한 학생회에 소속 단체의 다가오는 행사, 제안 수, 확정된 협찬 수, 성과 숫자를 보여 줌(메시지, 연락처, 계약서 내용은 보여 주지 않아요)":
    "Showing the linked council a club's coming events, proposal and sponsorship counts and results (never its messages, contacts or contracts)",
  "어느 쪽이든 연결을 끊거나 탈퇴할 때까지": "Until either side unlinks or leaves",
  "카카오 · 네이버 계정을 연결한 경우 그 서비스의 회원 번호와 연결한 시각":
    "If a Kakao or Naver account is linked, its member number with that service and when it was linked",
  "연결한 카카오 · 네이버 계정으로 로그인": "Logging in with the linked Kakao or Naver account",
  "연결을 끊거나 탈퇴할 때까지": "Until it is unlinked or the member leaves",
  "로그인한 기기(브라우저와 운영체제 종류, 로그인한 시각, 마지막 사용 시각)":
    "Logged-in devices (browser and operating system, when they logged in and were last used)",
  "내 정보의 '로그인한 기기'에서 어디서 로그인돼 있는지 보고 로그아웃시키기":
    "Showing where the account is logged in, under 'Logged-in devices' in My Info, and logging devices out",
  "로그아웃하거나 로그인이 끝날 때까지(최대 7일)": "Until logout or the login expires (7 days at most)",
  "2단계 인증을 켠 경우 인증 앱의 비밀 키와 복구 코드(복구 코드는 복원할 수 없게 암호화)":
    "With two-step login on, the authenticator app's secret key and the recovery codes (the codes stored irreversibly)",
  "로그인할 때 비밀번호 다음에 코드를 한 번 더 확인": "Checking a code after the password at login",
  "2단계 인증을 끄거나 탈퇴할 때까지": "Until two-step login is turned off or the member leaves",
  "담당자 이름, 직책, 휴대폰 번호": "Contact name, position and mobile number",
  "협찬이 확정된 상대와 연락하고, 운영 문의에 답하기": "Contact between the partners of a confirmed sponsorship, and replies to questions to the operators",
  "탈퇴하거나 내 정보에서 바꿀 때까지": "Until you leave or change it in My Account",
  "탈퇴할 때까지": "Until account deletion",
  "소개, 브랜드의 매장 주소, SNS 주소, 포트폴리오, 행사·캠페인 정보와 행사 페이지(장소, 소개, 사진, 협찬 혜택 묶음, 행사 유형과 시각, 예상 참가자 구성, 홍보·배포 계획과 이행에 동의한 시각, 기획안 PDF), 협찬 제안":
    "Profile, a brand's store address, social media addresses, portfolio, event and campaign information and event pages (venue, introduction, photos, sponsorship packages, the kind and times of the event, who is expected, the promotion plan and when it was agreed, the plan PDF), sponsorship proposals",
  "다른 회원에게 소개를 보여 주고, 학교와 매장 사이의 거리를 알려 협찬을 연결":
    "Showing profiles to other members, telling them the distance between schools and stores, and connecting sponsorships",
  "탈퇴하거나 직접 지울 때까지": "Until account deletion or until deleted by the member",
  "주고받은 메시지": "Messages sent and received",
  "주고받은 메시지와 채팅으로 보낸 사진·PDF(파일 이름과 크기 포함)":
    "Messages sent and received, and photos and PDFs sent in chat (with their file names and sizes)",
  "회원 사이의 대화": "Conversations between members",
  "관리자에게 보낸 질문과 답변": "Questions sent to our team and their answers",
  "오류 기록(서버나 화면에서 난 오류의 내용, 위치, 페이지 주소, 시각)":
    "Error records (what went wrong on the server or a page, where, the page's address and when)",
  "서비스 오류를 찾아 고치기. 이름, 이메일, 입력한 내용은 넣지 않아요":
    "Finding and fixing errors in the service. Names, emails and what was typed are left out",
  "최근 200개까지, 그보다 오래된 것은 지워요": "The latest 200; older ones are deleted",
  "브랜드의 사업자등록번호와 확인한 시각": "A brand's business registration number and when it was verified",
  "찜한 단체·브랜드": "Student groups and brands you saved",
  "모집 게시판 글(제목, 내용, 협찬 종류, 마감일, 행사)과 어느 글에 지원했는지":
    "Recruit board posts (title, text, kinds of sponsorship, deadline, event) and which posts you applied to",
  "협찬 상대를 모집하고, 상대 쪽 회원이 보고 지원하도록 보여 주기":
    "Looking for sponsorship partners, and showing the posts to the other side's members so they can apply",
  "이 기기 알림을 켠 경우 브라우저가 만든 푸시 주소와 암호화 키": "If you turn on device notifications, the push address and encryption keys your browser made",
  "새 제안과 메시지, 다가오는 일정을 그 기기에 알리기": "To tell that device about new proposals, messages and coming dates",
  "알림을 끄거나 그 기기의 로그인이 끝날 때까지(최대 7일)": "Until you turn notifications off or that device's login ends (7 days at most)",
  "이 기기 알림을 켜면, 다시 로그인했을 때 이어지도록 켠 계정의 번호와 푸시 주소를 브라우저 저장소(localStorage)에 둬요. 알림을 끄거나 직접 로그아웃하면 지워져요.": "If you turn on device notifications, the account's number and the push address are kept in browser storage (localStorage) so they continue when you log in again. They are deleted when you turn notifications off or log out.",
  "이 기기 알림을 켜면, 그 브라우저를 만든 회사(Google, Apple, Mozilla, Microsoft, 모두 미국)의 푸시 서버를 거쳐 알림을 보내요. 알림의 제목과 짧은 안내는 그 기기만 풀 수 있게 암호화해서 푸시 서버는 읽을 수 없고, 메시지 내용은 싣지 않아요.": "If you turn on device notifications, they go through the push servers of the company that made your browser (Google, Apple, Mozilla or Microsoft, all in the United States). A notification's title and short line are encrypted so that only that device can read them, and message text is left out.",
  "브라우저 회사의 푸시 서버: Google LLC, Apple Inc., Mozilla Corporation, Microsoft Corporation (각 회사 개인정보 안내의 문의 경로)": "Browser companies' push servers: Google LLC, Apple Inc., Mozilla Corporation, Microsoft Corporation (the contact in each company's privacy notice)",
  "푸시 주소와, 그 기기만 풀 수 있게 암호화한 알림": "The push address, and the notification encrypted for that device alone",
  "이 기기 알림을 켠 회원에게 알릴 때 네트워크로": "Over the network, when notifying a member who turned device notifications on",
  "기기에 알림 전하기": "Delivering notifications to the device",
  "전하지 못하면 최대 하루, 그 밖은 그 회사의 보관 정책을 따라요": "Up to a day if undelivered, otherwise that company's retention policy",
  "받을 메일 설정과 메일 언어": "Your email choices and email language",
  "고른 종류의 알림 메일만, 쓰는 언어로 보내기": "Sending only the kinds of notice email you chose, in the language you use",
  "탈퇴하거나 바꿀 때까지": "Until you leave or change them",
  "캘린더 구독 링크(비밀 주소)": "Calendar subscription link (a secret address)",
  "구독한 캘린더 앱에 행사와 협찬 일정을 보내기. 링크를 아는 사람은 일정을 볼 수 있어요": "Sending your event and sponsorship dates to the calendar apps that subscribed. Anyone with the link can see the dates",
  "탈퇴하거나 링크를 지우거나 새 링크로 바꿀 때까지": "Until you leave, delete the link or get a new one",
  "마음에 드는 상대를 모아 두고 다시 보기": "Keeping the partners you like to come back to",
  "탈퇴하거나 찜을 풀 때까지": "Until you leave or unsave them",
  "읽은 알림(알림의 종류와 그 대상의 번호)": "Notifications you've read (the kind of notification and the number of what it's about)",
  "읽지 않은 알림이 있을 때만 종에 점을 보여 주기": "Showing a dot on the bell only while a notification is unread",
  "탈퇴할 때까지, 지난 알림은 다음에 읽을 때 지워요": "Until you leave; past notifications are dropped the next time you read one",
  "국세청에서 사업자를 확인하고 소개에 '사업자 확인'을 표시":
    "Checking the business with the National Tax Service and marking the profile 'Business verified'",
  "브랜드가 사업자 확인을 하면, 적은 사업자등록번호, 개업일자, 대표자 성명을 공공데이터포털을 거쳐 국세청의 사업자등록정보 진위확인 서비스에 보내 확인해요. 대표자 성명과 개업일자는 저장하지 않아요.":
    "When a brand verifies its business, the business registration number, opening date and representative's name it enters are sent through the Public Data Portal to the National Tax Service's business registration check. The representative's name and opening date aren't kept.",
  "신고(신고한 회원, 신고된 회원, 사유와 설명, 신고한 메시지나 후기의 글, 운영자의 처리)와 차단한 상대, 운영자가 이용을 정지한 시각":
    "Reports (who reported, who was reported, the reason and description, the text of the reported message or review, and what the operators did), the accounts a member blocked, and when the operators suspended an account",
  "스팸·괴롭힘·사기를 막고 운영자가 확인해 처리": "Stopping spam, harassment and fraud, checked and settled by the operators",
  "신고한 회원이나 신고된 회원이 탈퇴할 때까지, 차단은 풀 때까지":
    "Until the member who reported or the reported member leaves; blocks until lifted",
  "운영자 메모(운영자가 회원에 대해 남긴 메모와 시각, 태그, 질문의 담당자와 보류 여부)와 운영자의 처리 기록(입금 확인, 신고 처리, 정지, 답변 같은 일의 종류, 대상 번호, 시각)":
    "Operators' notes on a member (the note and when it was written, tags, and who handles its questions and whether they are on hold) and the operators' log (the kind of action, such as confirming a transfer, handling a report, a suspension or an answer, the target's number and the time)",
  "신고·문의·결제를 이어서 처리하고, 누가 언제 무엇을 했는지 확인":
    "Following up on reports, questions and payments, and seeing who did what and when",
  "탈퇴할 때까지, 처리 기록은 최근 500건까지":
    "Until the member leaves; the log keeps the latest 500 entries",
  "임시 전자 계약서(할 일, 확인한 시각, 완료 표시, 증빙 링크와 사진, 보낸 물품의 택배사와 운송장 번호, SNS 게시물 링크와 캡처 사진과 도달 수, 협찬 취소 요청과 그 이유)":
    "Provisional e-contracts (items, when they were confirmed, items marked done, proof links and photos, the carrier and tracking number of goods sent, SNS post links, screenshots and reach, requests to call the sponsorship off and why)",
  "확정된 협찬의 할 일을 두 회원이 함께 정하고 결과를 남김":
    "Letting the two members of a confirmed sponsorship agree on what each will do and keep the results",
  "약속한 두 회원 중 한쪽이 탈퇴할 때까지": "Until either of the two members leaves",
  "협찬 후기(별점, 고른 태그, 한 줄 후기, 쓴 단체·브랜드와 행사 이름)와 받은 쪽의 답글, 운영자가 내린 후기나 답글을 지운 뒤에 남는 내림 표시(내용 없음)":
    "Sponsorship reviews (stars, tags picked, the line written, the names of the group or brand that wrote it and of the event) and the reviewed side's replies, and the mark (without its content) kept when a review or reply the operators took down is deleted",
  "협찬 상대를 고를 때 참고하도록 받은 쪽의 상세 정보에 누구나 볼 수 있게 보여 줌":
    "Shown to everyone on the reviewed side's profile, to help others choose a partner",
  "쓴 회원이 지우거나, 쓴 회원이나 받은 회원이 탈퇴할 때까지":
    "Until the writer deletes it, or the writer or the reviewed member leaves",
  "학생단체가 보낸 가게 초대(카카오맵의 가게 번호와 주소, 보낸 시각, 가입한 브랜드)":
    "Shop invitations student groups send (the shop's Kakao Map number and address, when it was sent, the brand that joined)",
  "초대받은 가게가 가입하면 그 가게를 브랜드와 잇고 초대한 단체에 알림":
    "Linking an invited shop to its brand once it joins, and letting the group that invited know",
  "초대한 단체가 탈퇴할 때까지": "Until the group that invited leaves",
  "문의 응대": "Responding to inquiries",
  "이메일 인증번호": "Email verification codes",
  "가입과 비밀번호 재설정 때 이메일 확인": "Verifying the email address at sign-up and password reset",
  "최대 30분": "Up to 30 minutes",
  "로그인 상태(접속 토큰)": "Login status (access token)",
  "로그인 유지": "Keeping members logged in",
  "7일, 로그아웃하거나 비밀번호를 다시 정하면 바로 삭제":
    "7 days; deleted immediately upon logout or password reset",
  "접속 주소(IP)": "Access address (IP)",
  "로그인·인증번호 무차별 시도와 지나친 요청 막기": "Preventing brute-force attempts at login and verification codes, and floods of requests",
  "횟수를 세는 동안만(최대 하루). 데이터베이스에는 되돌릴 수 없는 값(해시)으로만 두고, 시간이 지나면 지워요":
    "Only while requests are counted (a day at most). The database keeps it only as an irreversible value (a hash), deleted once that time is over",
  "현장 QR 참여자": "On-Site QR Participants",
  "행사 현장에서 QR을 스캔한 참여자에게는 이름이나 연락처를 받지 않아요. 서버에는 '참여자 #번호'와 시각, 일회용 참여 코드와 쿠폰 번호, 쿠폰 수령·방문 여부만 남아요. 참여 코드는 행사가 끝나면(쿠폰을 받았다면 쿠폰 사용 기간 7일이 지나면) 지워지고, 집계 숫자만 남아요. 같은 휴대폰에서 두 번 세지 않도록 그 참여 코드를 휴대폰 브라우저에도 저장해요.":
    "No name or contact information is collected from participants who scan a QR code at an event. The server keeps only 'Participant #number' and the time, a one-time participation code and coupon number, and whether a coupon was received and a visit was made. The participation code is deleted when the event ends (or, if a coupon was received, after the coupon's 7-day validity period has passed), and only aggregate counts remain. To avoid counting the same phone twice, the participation code is also stored in the phone's browser.",
  "브라우저에 저장하는 정보": "Information Stored in the Browser",
  "로그인 상태를 기억하려고 접속 토큰을 브라우저 저장소(localStorage)에 둬요. 로그아웃하면 지워져요.":
    "To remember the login status, the access token is kept in browser storage (localStorage). It is deleted upon logout.",
  "첫 화면 소개 애니메이션을 첫 방문에만 보여 주려고 브라우저 저장소(localStorage)에 재생 기록을 둬요. 앞으로·뒤로 이동을 기억하려고 탭을 닫으면 사라지는 저장소(sessionStorage)도 써요.":
    "To show the opening animation on the first visit only, a note that it played is kept in browser storage (localStorage). Storage that is cleared when the tab is closed (sessionStorage) is also used to remember forward and back navigation.",
  "방문 통계를 내려고 Google Analytics를 써요. Google이 브라우저에 쿠키(_ga로 시작, 최대 2년)를 두고 본 화면의 주소, 기기와 브라우저 종류, 대략적인 지역, 버튼 사용과 가입 같은 이벤트를 받아요. 이름, 이메일, 메시지 내용은 보내지 않아요. 쿠키는 브라우저 설정에서 지우거나 막을 수 있어요.":
    "Google Analytics is used for visit statistics. Google places cookies in the browser (starting with _ga, for up to 2 years) and receives the address of the screens viewed, the device and browser type, the approximate region, and events such as button use and sign-ups. No names, email addresses or message content are sent. The cookies can be deleted or blocked in the browser settings.",
  "제3자 제공과 처리 위탁": "Provision to Third Parties and Outsourcing of Processing",
  "회원의 개인정보를 다른 회사에 제공하지 않아요.":
    "Members' personal information is not provided to other companies.",
  "메일 발송 서비스를 연결하면, 인증 메일과 알림 메일(새 협찬 제안과 답, 답을 기다리는 제안, 새 메시지, 다가오는 일정, 임시 전자 계약서와 후기, 문의 답변, 주간 추천 요약)을 보내기 위해 이메일 주소와 메일 내용을 메일 발송 업체 Resend(미국)에 맡겨요. 메일을 보낸 뒤에는 그 업체의 보관 정책을 따르고, 지금은 연결되어 있지 않아요.":
    "Once a mail service is connected, email addresses and the content of the emails are entrusted to the mail delivery company Resend (United States) to send verification emails and notices (new sponsorship proposals and answers, proposals waiting for an answer, new messages, upcoming dates, provisional e-contracts and reviews, answers to questions, weekly picks). After sending, that company's retention policy applies. It is not connected at the moment.",
  "서비스를 운영하기 위해 회원 정보와 서비스의 모든 데이터(계정, 소개, 행사, 협찬 제안, 메시지, 임시 전자 계약서와 증빙 사진, 후기)를 서버 호스팅 업체 Vercel(미국, 서버는 싱가포르)과 데이터베이스 업체 Neon(미국, 저장 위치는 싱가포르)에 맡겨요. 회원이 탈퇴하거나 서비스를 마칠 때까지 맡기고, 백업은 아래처럼 최대 10일 남아요.":
    "To run the service, member information and all of the service's data (accounts, introductions, events, sponsorship proposals, messages, provisional e-contracts and proof photos, reviews) are entrusted to the hosting provider Vercel (USA; servers in Singapore) and the database provider Neon (USA; stored in Singapore). They are entrusted until a member leaves or the service ends, and backups remain for up to 10 days as described below.",
  "SNS 게시물이 유튜브 영상이면, 공개 조회수를 가져오기 위해 영상 ID를 Google(미국)의 YouTube Data API에 보내요. 회원 정보는 보내지 않아요.":
    "When an SNS post is a YouTube video, we send its video ID to Google's (USA) YouTube Data API to read the public view count. No member information is sent.",
  "방문 통계를 내기 위해 본 화면의 주소, 버튼 사용 같은 이용 기록, 쿠키 식별자와 기기 정보를 Google(미국)의 Google Analytics에 맡겨요. Google은 이 기록을 최대 14개월 보관하고, 이름, 이메일, 메시지 내용은 보내지 않아요.":
    "To produce visit statistics, the addresses of the screens viewed, usage records such as button use, cookie identifiers and device information are entrusted to Google Analytics by Google (United States). Google keeps these records for up to 14 months, and no names, email addresses or message content are sent.",
  "그 밖에 새로 맡기는 일이 생기면 받는 곳과 맡기는 일을 이곳에 먼저 적고 알려 드려요.":
    "If any other processing is newly outsourced, the recipient and the outsourced task will first be listed here and members will be notified.",
  "다른 회원에게 보이는 정보": "Information Visible to Other Members",
  "단체명·브랜드명, 분류, 학교, 소개, SNS, 포트폴리오, 다가오는 행사와 브랜드의 매장 주소(그리고 학교와의 거리)는 상대 유형의 회원에게 보여요. 이메일과 비밀번호는 보이지 않아요. 협찬 제안과 메시지는 주고받은 두 회원만 볼 수 있어요. 담당자 이름·직책·휴대폰 번호는 협찬이 확정된 두 회원만 그 임시 전자 계약서에서 볼 수 있어요.":
    "The group or brand name, category, school, profile, social media, portfolio, upcoming events and a brand's store address (with its distance from a school) are visible to members of the other type. Email addresses and passwords are not visible. Sponsorship proposals and messages can be seen only by the two members who exchanged them. The contact name, position and mobile number show only to the two members of a confirmed sponsorship, on its e-contract.",
  "지우기와 회원의 권리": "Deletion and Members' Rights",
  "회원은 자기 개인정보를 보거나 고치거나 지우거나 처리를 멈춰 달라고 요청할 수 있어요.":
    "Members may request to access, correct or delete their personal information, or to suspend its processing.",
  "소개는 내 정보에서 고칠 수 있고, 행사는 내 행사에서 고치거나 지울 수 있어요.":
    "Profiles can be edited in My Info, and events can be edited or deleted in My Events.",
  "내 정보의 '회원 탈퇴'에서 탈퇴하면 계정 정보, 소개, 행사·캠페인, 협찬 제안, 메시지와 채팅으로 주고받은 사진·PDF(상대방 쪽 대화 포함), 함께 관리하는 사람과 보낸 초대, 관리자에게 보낸 질문, 보낸 가게 초대, 임시 전자 계약서와 증빙 사진(상대방 쪽 포함), 남기고 받은 후기, 보내거나 받은 신고와 차단 기록이 바로 지워지고 되살릴 수 없어요. 초대로 가입한 브랜드가 탈퇴하면 그 가게는 다시 초대할 수 있는 상태가 돼요.":
    "When a member deletes their account from 'Delete Account' in My Info, their account information, profile, events and campaigns, sponsorship proposals, messages and the photos and PDFs sent in chat (including the other party's side of the conversation), co-admins and the invitations sent, questions sent to the administrators, shop invitations they sent, provisional e-contracts with their proof photos (including the other party's), the reviews they wrote and got, and the reports and blocks they made or were the subject of are deleted immediately and cannot be restored. When a brand that joined from an invitation leaves, that shop can be invited again.",
  "그 밖의 요청은 도움말 센터의 '관리자에게 질문하기'로 보내 주세요. 확인한 뒤 지체 없이 처리해요.":
    "Please send any other requests through 'Ask the Administrators' in the Help Center. They will be processed without delay after review.",
  "안전하게 지키는 방법": "Security Measures",
  "비밀번호는 복원할 수 없는 방식(scrypt)으로 바꿔 저장해요.":
    "Passwords are stored after being transformed with a method that cannot be reversed (scrypt).",
  "로그인과 인증번호, 관리자 기능은 시도 횟수를 제한해요.":
    "The number of attempts is limited for login, verification codes and administrator functions.",
  "문의": "Contact",
  "개인정보 보호책임자: 운영자 {name} · 전화 {phone} · 이메일 {email}": "Privacy officer: the operator, {name} · Phone: {phone} · Email: {email}",
  "개인정보에 관한 문의와 요청은 위 전화나 이메일, 도움말 센터의 '관리자에게 질문하기'로 보내 주세요. 개인정보 침해에 대한 상담은 개인정보침해신고센터(국번 없이 118)에서도 받을 수 있어요.":
    "Please send inquiries and requests about personal information to the phone number or email above, or through 'Ask the Administrators' in the Help Center. Counseling on privacy infringement is also available from the Personal Information Infringement Report Center (dial 118 without an area code).",
  "학교와의 거리를 계산하기 위해, 브랜드가 적은 매장 주소를 오픈스트리트맵 재단(영국)의 주소 검색(Nominatim)에 보내 좌표로 바꿔요. 학생단체에게 학교 근처 가게를 보여 줄 때는 학교 위치만 카카오(대한민국)에 보내고, 받은 가게 정보는 저장하지 않아요. 가게를 초대하면 카카오가 허락한 가게 번호와 카카오맵 주소만 남겨요. 가게 지도는 카카오맵(대한민국)의 지도 화면을 불러와 그려요.":
    "To calculate the distance from schools, the store address a brand enters is sent to the OpenStreetMap Foundation's address search (Nominatim, United Kingdom) to turn it into coordinates. To show student groups the shops near their school, only the school's location is sent to Kakao (Korea), and the shop details that come back are not stored. When a group invites a shop, only the shop's number and Kakao Map address, which Kakao allows, are kept. The shop map loads its map view from Kakao Map (Republic of Korea).",
  "내 정보의 '내 데이터 내려받기'로 계정 정보, 소개, 행사, 협찬 제안, 메시지, 질문, 가게 초대, 임시 전자 계약서, 남기고 받은 후기, 보낸 신고와 차단한 상대를 파일 하나로 내려받을 수 있어요.":
    "With 'Download my data' under My Account, you can download your account details, introduction, events, proposals, messages, questions, shop invitations, provisional e-contracts and the reviews you wrote and got, the reports you sent and the accounts you blocked as one file.",
  "서버 장애에 대비한 백업은 최근 20개까지 남겨요. 백업은 하루 두 번 이상 새로 찍혀서, 지운 내용도 최대 10일 남아 있다가 새 백업으로 바뀌며 사라져요.":
    "Backups kept against server failures are limited to the latest 20. New ones are taken at least twice a day, so deleted data may remain for up to 10 days until newer backups replace them.",
  // 유료 서비스 (사업계획서의 수익 모델)
  "협찬 수수료: 협찬이 확정돼도 브랜드와 학생단체 모두 서비스에 수수료를 내지 않아요.":
    "Sponsorship fee: none. Neither brands nor student groups pay the Service a fee when a sponsorship is confirmed.",
  "결제는 토스페이먼츠의 카드 결제창이나 계좌 입금으로 해요. 계좌 입금은 운영자가 입금을 확인하면 반영돼요. 결제를 마치지 않은 주문은 마지막으로 주문하거나 입금을 요청한 때부터 7일이 지나면 취소되고, 다시 주문하면 돼요. 카드 정보는 서비스가 받지 않고 토스페이먼츠가 처리해요.":
    "You pay by card through Toss Payments' payment window or by bank transfer. A bank transfer takes effect once the operators confirm it. An order left unpaid is canceled 7 days after it was last placed or a transfer was requested, and you can simply order again. The service never receives card details; Toss Payments handles them.",
  "유료 서비스와 결제":
    "Paid Services and Payment",
  "협찬 금액, 제공 물품, 일정 같은 조건과 그 이행은 두 회원이 직접 정하고 책임져요. 협찬금은 브랜드가 학생단체에 직접 주고, 서비스는 맡아 두거나 대신 보내지 않아요.":
    "The two members set and are responsible for the terms, such as the amount, the items given and the schedule, and for carrying them out. The brand pays the sponsorship money to the student group directly; the service neither holds nor forwards it.",
  "결제 기록(주문 번호, 산 것, 금액, 쓴 프로모션 코드와 할인액, 결제 방법, 결제·취소 시각과 이유, 토스페이먼츠의 결제 키와 카드 영수증 주소, 고객 키)":
    "Payment records (order number, what was bought, amount, the promo code used and its discount, payment method, when it was paid or canceled and why, Toss Payments' payment key and card receipt address, customer key)",
  "유료 서비스 결제와 환불, 세금 신고":
    "Paying for and refunding paid services, tax filing",
  "결제한 날부터 5년(전자상거래법에 따라 탈퇴해도 이 기간에는 보관)":
    "5 years from payment (kept through this period even after leaving, as the E-Commerce Act requires)",
  "회원이 결제하면 주문 번호, 산 것, 금액, 이메일을 결제 대행사 토스페이먼츠(대한민국)에 보내 결제를 처리해요. 카드 정보는 토스페이먼츠가 직접 받고 서비스는 받지 않아요.":
    "When a member pays, the order number, what is bought, the amount and the email are sent to the payment processor Toss Payments (Republic of Korea) to process the payment. Toss Payments receives the card details directly; the service does not.",
  "수수료와 리포트를 유료로 받던 때(2026년 11월 18일까지) 낸 금액은 결제 기록으로 남고, 그 환불은 결제할 때의 약관을 따라요.":
    "Amounts paid while the fee and the report were charged (until 18 November 2026) stay as payment records, and their refunds follow the terms at the time of payment.",
  "참여자가 고르면 답하는 선택 설문(학년, 전공 계열, 쿠폰 가게에 가 본 적이 있는지, 성별)은 누가 답했는지 남기지 않고 행사별 숫자로만 모아요. 브랜드의 상세 분석 리포트에 관객 구성으로 보여요.":
    "The optional survey participants may answer (year, field of study, whether they had been to the coupon's store, gender) keeps no record of who answered; it is only counted per event, and shows as the audience in the brand's detailed analysis report.",
  "가입 확인 서류(초대받아 가입하는 가게의 사업자등록증이나 재직 서류, 공동 관리자의 재직 증명)":
    "Sign-up documents (a business registration or proof of employment from shops signing up by invitation, and co-admins' proof of employment)",
  "운영자가 소속을 확인하고 가입을 승인하기": "So operators can confirm who you are with and approve the sign-up",
  "승인하거나 거절하면 바로 지워요": "Deleted as soon as it is approved or rejected",
  "저장한 제안 문구(이름과 내용, 10개까지)": "Saved proposal messages (their names and text, up to 10)",
  "다음 제안을 보낼 때 불러와 쓰기": "To use them again in later proposals",
  "탈퇴하거나 문구를 지울 때까지": "Until you leave or delete the message",
  "친구 초대 기록(내 초대 코드, 어떤 회원의 링크로 가입했는지, 보상의 승인 상태와 시각)": "Invitation records (your invitation code, whose link you signed up through, and the reward’s approval status and time)",
  "초대한 회원 수를 보여 주고, 초대받은 곳의 첫 협찬이 성사되면 운영자 확인을 거쳐 초대한 회원에게 보상하기": "To show how many you invited, and to reward the inviter after an operator’s check once the invited account’s first sponsorship goes through",
  "탈퇴할 때까지, 초대한 회원이 탈퇴하면 그 연결을 지워요. 초대받은 회원이 탈퇴해도 연간 보상 상한을 위해 회원을 알 수 없게 한 보상 기록은 남아요": "Until you leave; the link is removed if the inviter leaves. If the invited member leaves, a reward record that no longer identifies them stays for the yearly limit",
  "협찬 결산 공개 설정(공개 링크, 금액을 보여 줄지, 협찬마다 남긴 쓰임 메모)": "Public ledger settings (the public link, whether amounts show, and the note on each sponsorship)",
  "학생단체가 링크를 만들면 링크를 아는 누구나 받은 협찬의 브랜드, 품목, 행사, 메모와 QR 참여 수를, 고르면 금액까지 보게 하기": "Once a group makes the link, anyone with it sees the brands, goods, events, notes and QR check-ins of the sponsorships it received, and the amounts if it chooses",
  "탈퇴하거나 공개를 멈출 때까지(멈추면 예전 링크는 열리지 않아요)": "Until you leave or stop sharing (the old link stops working)",
  "기수(운영진 이름과 맡기 시작한 날)": "Terms (each team’s name and the day it took over)",
  "협찬 기록과 인수인계 파일을 기수별로 나눠 보여 주기": "To show the sponsorship record and the handover file by term",
  "탈퇴하거나 지울 때까지": "Until you leave or delete them",
  "상세 성과 리포트: 따로 돈을 받지 않아요. 행사 날부터 보고 PDF로 저장하고 링크로 공유할 수 있어요. 행사 운영권 판매를 시작한 뒤에는 운영권을 산 협찬에서 볼 수 있어요.":
    "Detailed report: no separate charge. It opens from the event's day, and can be saved as a PDF and shared by link. Once the operation pass is on sale, it opens for sponsorships with a pass.",
  "환불은 도움말 센터의 '관리자에게 질문하기'로 요청해 주세요. 카드 결제는 결제를 취소해 돌려드리고, 계좌 입금은 받은 계좌로 돌려드려요. 환불하기로 확인한 날부터 3영업일 안에 돌려드려요. 결제 내역과 영수증은 내 정보의 '결제 내역'에서 볼 수 있어요.":
    "Ask for refunds through 'Ask the operators' in the help center. Card payments are refunded by canceling them, and bank transfers to the account they came from, within 3 business days of confirming the refund. Your payments and receipts are under 'Payments' in My Account.",
  "산 것이 서비스가 표시하거나 광고한 내용과 다르면 위 기간과 상관없이, 받은 날부터 3개월 안에, 그 사실을 알았거나 알 수 있었던 날부터 30일 안에 환불을 요청할 수 있어요.":
    "If what you bought differs from what the Service displayed or advertised, you may ask for a refund regardless of the periods above, within 3 months of receiving it and within 30 days of when you learned or could have learned of the difference.",
  "사칭, 성과 수치 조작, 다른 회원 괴롭힘, 서비스 운영 방해처럼 이 약관을 어기면 경고하거나 이용을 제한할 수 있어요. 제한하기 전에 이유와 이의를 제기하는 방법을 알려요. 다른 회원의 피해를 막으려고 급히 제한해야 하면 제한한 뒤 바로 알려요.":
    "If a member violates these terms, for example by impersonation, inflating results, harassing other members or disrupting the Service, the Service may issue a warning or restrict their use. Before restricting, the Service gives the reason and how to object. If it must act at once to prevent harm to other members, it tells the member right after.",
  "약관 위반을 이유로 회원 자격을 없앨 때는 30일 이상 소명할 기회를 드려요.":
    "Before ending a membership for violating these terms, the Service gives at least 30 days to respond.",
  "서비스는 회원 사이의 거래를 보증하지 않고, 회원이 올린 정보가 정확한지 미리 확인할 의무를 지지 않아요. 다만 서비스의 고의나 과실로 손해가 생기면 법령에 따라 책임져요.":
    "The Service does not guarantee transactions between members and has no duty to check beforehand that information posted by members is accurate. If damage arises from the Service's intent or negligence, the Service is liable as the law provides.",
  "약관을 바꿀 때는 시행일과 바꾸는 이유를 현재 약관과 함께 시행 7일 전부터 서비스 안에 알려요. 회원에게 불리하게 바꿀 때는 시행 30일 전부터 바뀌기 전과 후를 비교해 알리고, 이메일 등으로 회원에게 따로 알려요.":
    "When these terms change, the effective date and the reason are posted in the Service with the current terms from 7 days before. Changes unfavorable to members are posted from 30 days before with a comparison of before and after, and members are also told individually, for example by email.",
  "바뀐 약관은 시행일 이후에 맺는 계약과 결제에 적용해요. 이미 맺은 계약과 결제는 전 약관을 따라요.":
    "Changed terms apply to contracts and payments made on or after the effective date. Those already made stay under the earlier terms.",
  "운영자 계정(이름, 이메일, 비밀번호(복원할 수 없게 암호화), 2단계 인증 비밀값과 복구 코드(복구 코드는 복원할 수 없게 암호화), 로그인 상태, 로그인한 시각)":
    "Operator accounts (name, email, password (encrypted so it can't be recovered), two-step login secret and recovery codes (recovery codes encrypted so they can't be recovered), login state, login times)",
  "운영자 콘솔에 로그인하고, 운영자가 한 일이 누구의 일인지 남기기":
    "Logging in to the operators' console and recording which operator did what",
  "계정을 없앨 때까지. 끈 뒤에도 처리 기록에 이름을 보여 주려고 남겨요. 로그인 상태는 최대 8시간":
    "Until the account is removed. It stays after being turned off so that its name still shows in the activity log. Login state lasts up to 8 hours",
  "국외 이전":
    "Transfers abroad",
  "서비스를 제공하는 계약을 이행하려고 아래처럼 개인정보를 국외에 맡겨요. 개인정보 보호법 제28조의8 제1항 제3호에 따라 이 방침으로 알려요.":
    "To perform the contract for the Service, personal information is entrusted abroad as below. This policy gives notice of it under Article 28-8(1)3 of the Personal Information Protection Act.",
  "이전받는 곳과 연락처":
    "Recipient and contact",
  "국가":
    "Country",
  "시기와 방법":
    "When and how",
  "미국(서버는 싱가포르)":
    "United States (servers in Singapore)",
  "회원 정보와 서비스의 모든 데이터":
    "Member information and all of the Service's data",
  "서비스를 쓸 때마다 네트워크로":
    "Over the network whenever the Service is used",
  "서버 호스팅":
    "Server hosting",
  "탈퇴하거나 서비스를 마칠 때까지":
    "Until you leave or the Service ends",
  "Neon, LLC, Databricks 계열 (privacy@databricks.com)":
    "Neon, LLC, a Databricks company (privacy@databricks.com)",
  "미국(저장 위치는 싱가포르)":
    "United States (stored in Singapore)",
  "데이터베이스 보관":
    "Database storage",
  "탈퇴하거나 서비스를 마칠 때까지, 백업은 최대 10일 더":
    "Until you leave or the Service ends, with backups for up to 10 days more",
  "미국":
    "United States",
  "이메일 주소와 메일 내용":
    "Email address and message content",
  "메일을 보낼 때 네트워크로. 지금은 연결되어 있지 않아요":
    "Over the network when mail is sent. It isn't connected now",
  "인증 메일과 알림 메일 보내기":
    "Sending verification and notice mail",
  "그 업체의 보관 정책을 따라요":
    "Under that company's retention policy",
  "Google LLC (policies.google.com의 문의 경로)":
    "Google LLC (the contact path at policies.google.com)",
  "본 화면의 주소, 이용 기록, 쿠키 식별자, 기기 정보":
    "Addresses of screens viewed, usage records, cookie identifiers, device information",
  "화면을 볼 때 네트워크로":
    "Over the network when a screen is viewed",
  "방문 통계":
    "Visit statistics",
  "최대 14개월":
    "Up to 14 months",
  "영국, 네덜란드":
    "United Kingdom, Netherlands",
  "브랜드가 적은 매장 주소":
    "Shop addresses written by brands",
  "주소를 저장할 때 네트워크로":
    "Over the network when an address is saved",
  "주소를 좌표로 바꿔 학교와의 거리 계산":
    "Turning addresses into coordinates to work out the distance from schools",
  "그 재단의 보관 정책을 따라요":
    "Under that foundation's retention policy",
  "국외 이전을 거부하려면 탈퇴하거나 해당 기능을 쓰지 않으면 돼요. Vercel과 Neon 없이는 서비스를 제공할 수 없어서 거부하면 서비스를 쓸 수 없어요. 매장 주소를 적지 않으면 학교와의 거리를 볼 수 없어요. Google Analytics 쿠키는 브라우저 설정에서 막을 수 있고, 막아도 서비스를 그대로 쓸 수 있어요. 이 기기 알림은 켜지 않으면 푸시 서버로 보내지 않아요.":
    "To refuse a transfer abroad, leave the Service or don't use the feature concerned. The Service can't run without Vercel and Neon, so refusing them means not using the Service. Without a shop address, distance from schools isn't shown. Google Analytics cookies can be blocked in browser settings, and the Service works the same. Nothing is sent to push servers unless you turn on device notifications.",
  "파기 절차와 방법":
    "How information is destroyed",
  "보유 기간이 끝나거나 처리 목적을 이루면 지체 없이 지워요.":
    "Once the retention period ends or the purpose is met, information is deleted without delay.",
  "데이터베이스와 파일의 정보는 되살릴 수 없게 지워요. 개인정보를 종이 문서로 보관하지 않아요.":
    "Information in the database and files is deleted so it can't be restored. Personal information isn't kept on paper.",
  "법령에 따라 보존하는 정보는 아래 '지우기와 회원의 권리'에 근거와 항목을 적었어요.":
    "Information kept by law is listed with its basis under 'Deleting and your rights' below.",
  "결제 기록(주문, 결제, 취소와 그 이유)은 전자상거래법 제6조와 같은 법 시행령 제6조에 따라 결제한 날부터 5년 동안 보관하고, 탈퇴한 뒤에는 결제 확인과 분쟁 처리에만 써요. 기간이 지나면 지워요. 회원으로 있는 동안에는 산 리포트와 낸 수수료의 근거인 결제 완료 기록을 탈퇴할 때까지 둬요.":
    "Payment records (orders, payments, cancellations and their reasons) are kept for 5 years from payment under Article 6 of the E-Commerce Act and Article 6 of its Enforcement Decree. After leaving they are used only for confirming payments and handling disputes, and they are deleted when the period ends. While you are a member, completed payments stay until you leave because they back the reports you bought and the fees you paid.",
  "관리자 기능은 운영자 계정과 2단계 인증으로 들어와요. 첫 운영자를 만들기 전에는 별도의 관리자 토큰을 써요. 운영자가 한 일은 누가 했는지와 함께 기록해요.":
    "Administrator functions are entered with an operator account and two-step login. Until the first operator is made, a separate administrator token is used. What operators do is recorded along with who did it.",
  "운영자가 내려받는 백업 파일에는 비밀번호와 로그인, 결제, 현장 확인에 쓰는 값을 넣지 않아요.":
    "Backup files downloaded by operators leave out passwords and the values used for login, payment and on-site checks.",
  "서비스와 주고받는 데이터는 HTTPS로 암호화해요.":
    "Data exchanged with the Service is encrypted with HTTPS.",
  "보유 기간": "Retention",
  // 학생단체 확인 서류와 협찬 분쟁 기록
  "회원은 언제든 내 정보의 '회원 탈퇴'에서 비밀번호를 한 번 더 입력하고 탈퇴할 수 있어요. 탈퇴하면 계정과 회원이 만든 내용이 바로 지워지고 되살릴 수 없어요. 다만 결론이 나지 않은 협찬 분쟁이 있으면 분쟁이 끝나거나 거둔 뒤에 탈퇴할 수 있어요.": "Members can leave at any time from 'Leave' in My account by entering their password once more. Leaving deletes the account and everything the member made at once, and it can't be restored. If a sponsorship dispute is still awaiting a conclusion, though, members can leave once it ends or is withdrawn.",
  "학생단체 확인 서류(대표자 이름, 대표자의 재학 증명, 단체 소속 증빙)와 확인한 시각과 기한": "Student group verification documents (the representative's name, proof of the representative's enrollment, proof of the group's membership), and when it was verified and until when",
  "운영자가 대표자의 재학과 단체 소속을 확인하고 소개에 '단체 확인'을 1년 동안 표시": "Operators check the representative's enrollment and the group's membership, and show 'Group verified' on the listing for a year",
  "서류와 대표자 이름은 승인하거나 거절하면 바로 지워요. 확인한 시각과 기한은 탈퇴하거나 표시가 빠질 때까지": "The documents and the representative's name are deleted as soon as the request is approved or declined. The time verified and the expiry are kept until the member leaves or the mark is removed",
  "협찬 분쟁 기록(접수한 이유와 설명, 접수할 때의 계약 내용, 양쪽이 남긴 말, 증빙 사진·PDF, 운영자의 확인과 결론, 당사자에게 보이지 않는 운영자 메모)": "Sponsorship dispute records (the reason and description, the agreement as it was when opened, both sides' statements, evidence photos and PDFs, the operators' review and conclusion, and operator notes not shown to either side)",
  "약속이 지켜지지 않았을 때 양쪽의 입장과 증빙을 남기고, 운영자가 확인해 결론을 기록하기. 증빙은 양쪽 당사자와 운영자가 봐요": "When a promise isn't kept, keeping both sides' positions and evidence so operators can review them and record a conclusion. Both sides and the operators can see the evidence",
  "결론이 나지 않은 동안은 당사자가 탈퇴할 수 없어요. 결론이 나거나 거둔 뒤 한쪽이 탈퇴하면 떠난 쪽의 이름, 남긴 말과 증빙(접수한 쪽이면 접수 설명도)을 지우고, 남은 쪽의 말과 증빙, 접수할 때의 계약 내용, 운영자의 결론과 메모는 처음 한쪽이 탈퇴한 때부터 3년 동안 보관한 뒤 지워요": "Neither side can leave until there's a conclusion. Once it's concluded or withdrawn and one side leaves, that side's name, statements and evidence (and the description, if it opened the dispute) are deleted, while the other side's statements and evidence, the contract as filed and the operators' conclusion and notes are kept for 3 years from when the first side left, then deleted",
  "내 정보의 '회원 탈퇴'에서 탈퇴하면 계정 정보, 소개, 행사·캠페인, 협찬 제안, 메시지와 채팅으로 주고받은 사진·PDF(상대방 쪽 대화 포함), 함께 관리하는 사람과 보낸 초대, 관리자에게 보낸 질문, 보낸 가게 초대, 임시 전자 계약서와 증빙 사진(상대방 쪽 포함), 협찬 분쟁 기록과 증빙(결론이 난 분쟁은 아래처럼 상대방 쪽을 3년 보관), 저장한 관심 조건, 관심 없음으로 추천에서 뺀 상대, 분기 협찬 예산, 캠퍼스 캠페인 요청서와 견적, 남기고 받은 후기, 보내거나 받은 신고와 차단 기록이 바로 지워지고 되살릴 수 없어요. 초대로 가입한 브랜드가 탈퇴하면 그 가게는 다시 초대할 수 있는 상태가 돼요.": "Leaving from 'Leave' in My account deletes at once, with no way to restore them: account details, the listing, events and campaigns, sponsorship proposals, messages and the photos and PDFs exchanged in chat (including the other side's), co-admins and the invitations sent to them, questions to the operators, shop invitations sent, temporary e-agreements and proof photos (including the other side's), sponsorship dispute records and evidence (for a concluded dispute, the other side's part is kept 3 years as below), saved searches, partners removed from recommendations as not interested, quarterly sponsorship budgets, Campus Campaign requests and quotes, reviews written and received, and reports and blocks sent or received. If a brand that joined by invitation leaves, its shop can be invited again.",
  "결론이 나지 않은 협찬 분쟁의 당사자는 분쟁이 끝나거나 접수한 쪽이 거둔 뒤에 탈퇴할 수 있어요. 탈퇴로 상대의 증빙과 운영자의 기록이 지워지지 않게 하려는 거예요.": "A party to a sponsorship dispute without a conclusion can leave once the dispute ends or the side that opened it withdraws it. This keeps leaving from deleting the other side's evidence and the operators' records.",
  "저장한 관심 조건(검색어, 업종, 행사 종류, 학교)과 그 뒤 새로 맞은 상대": "Saved searches (words, industry, event kind, school) and the new matches found since",
  "조건에 맞는 새 상대를 메일과 목록으로 알리기": "Telling you about new matches by email and in the list",
  "캠퍼스 캠페인 요청서(제품, 지역, 기간, 학교 수, 대상, 요청 사항, 예산)와 운영자가 쓴 견적": "Campus Campaign requests (product, regions, period, number of schools, audience, requests, budget) and the quotes the operators write",
  "여러 학교 행사에서 캠페인을 집행하고 운영비를 결제하기": "Running a campaign across several schools' events and paying its operating fee",
  "탈퇴할 때까지(운영비 결제 기록은 위처럼 5년)": "Until you leave (the operating fee's payment record for 5 years, as above)",
  "탈퇴하거나 조건을 지울 때까지": "Until you leave or delete the search",
  "결론이 나거나 거둔 분쟁은 한쪽이 탈퇴해도 남은 쪽과 운영자가 나중에 확인할 수 있게, 떠난 쪽의 이름과 남긴 말·증빙만 지우고 처음 한쪽이 탈퇴한 때부터 3년 동안 보관해요. 기간이 지나면 증빙과 함께 지워요.": "A concluded or withdrawn dispute stays after one side leaves so the other side and the operators can check it later: only the leaving side's name, statements and evidence are deleted, and the rest is kept for 3 years from when the first side left, then deleted with its evidence.",
  "관심 없음으로 추천에서 뺀 상대와 고른 이유": "Partners removed from recommendations as not interested, and the reason picked",
  "맞지 않는 상대를 추천에서 빼기, 이유별 수로 추천 개선": "Keeping poor fits out of recommendations, and improving them from counts per reason",
  "탈퇴하거나 되돌릴 때까지": "Until you leave or undo it",
  "브랜드가 분기마다 정한 협찬 예산": "Sponsorship budgets a brand sets for each quarter",
  "성과 분석에서 예산 대비 집행과 남은 금액 보기": "Showing spending against the budget and what is left on Analytics",
  "탈퇴하거나 지울 때까지(보이는 분기 밖의 값은 다음 저장 때 지움)": "Until the account leaves or removes it (values outside the quarters shown are removed on the next save)",
  "기본 협찬은 학생단체, 브랜드, 매장 모두 무료예요. 추천, 직접 제안, 조건 확인, 협찬 확정까지 서비스에 돈을 내지 않아요. 브랜드나 매장은 아래 유료 서비스를 고를 때만 결제해요. 아래 금액은 부가세 별도이고, 결제할 때 부가세 10%를 더해요.":
    "Basic sponsorship is free for student groups, brands and shops. Recommendations, direct proposals, checking terms and confirming a sponsorship cost nothing. Brands and shops pay only when they choose the paid services below. The amounts below exclude VAT, and 10% VAT is added at checkout.",
  "행사 운영권: 협찬 1건마다 19,000원(부가세 포함 20,900원)이에요. 두 회원이 전자 계약서를 확인한 뒤 행사가 시작되기 전에 브랜드나 매장이 골라서 결제하고, QR과 연결된 쿠폰, 매장 직원의 사용 확인, 상세 성과 리포트를 그 협찬에 써요. 사지 않아도 협찬과 QR 체크인은 그대로예요. 판매를 시작하기 전에는 서비스에 '준비 중'으로 표시해요.":
    "Event operation pass: 19,000 won (20,900 won with VAT) per sponsorship. After both members confirm the e-contract and before the event begins, the brand or shop may choose to buy it, which adds QR-linked coupons, store staff's redemption checks and the detailed report to that sponsorship. Without it, the sponsorship and QR check-in stay as they are. Until it goes on sale, the service shows it as 'coming soon'.",
  "행사 운영권 환불: 행사가 시작되기 전에는 모두 돌려드려요. 행사가 시작된 뒤에는 쿠폰과 리포트를 이미 썼으므로 돌려드리지 않아요.":
    "Operation pass refunds: fully refunded before the event begins. Once the event has begun, the coupons and the report have been used, so it is not refunded.",
  "캠퍼스 캠페인: 한 회에 캠퍼스 3곳까지, 600,000원(부가세 포함 660,000원)부터 운영자가 범위에 맞춰 견적을 드려요. 운영자가 섭외, 조율, 이행 검수, 통합 리포트를 맡아요. 범위가 정해지면 운영비의 절반을 계약금으로, 통합 리포트를 검수한 뒤 나머지를 잔금으로 결제해요. 협찬금은 브랜드가 학생단체에, 현장 집행비는 브랜드가 집행 업체에 직접 지급하고, 서비스는 맡아 두거나 대신 내지 않아요. 계약금 환불은 섭외를 시작하기 전에는 모두, 그 뒤에는 따로 맺은 견적의 조건을 따라요.":
    "Campus campaign: up to 3 campuses per run, quoted by the operators to its scope from 600,000 won (660,000 won with VAT). The operators handle outreach, coordination, delivery checks and a combined report. Half the fee is paid as a deposit once the scope is set, and the rest as the balance after the combined report is reviewed. The brand pays sponsorship money to the student groups and on-site costs to the vendors directly, and the service never holds or pays them on the brand's behalf. The deposit is fully refunded before outreach begins, and after that under the terms of the separate quote.",
  "Growth와 상단 광고는 더 이상 팔지 않아요. 이미 결제한 이용 기간은 끝날 때까지 그대로 쓸 수 있고, 그 환불은 결제할 때의 약관을 따라요.":
    "Growth and top ads are no longer sold. Periods already paid for run until they end, and their refunds follow the terms in force when they were paid.",
}

export default en
