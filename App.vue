<script>
	import { syncStore, restoreLogin, restoreMessageRead, state } from '@/store/index.js'
	import { resumeChat } from '@/utils/chat.js'

	export default {
		onLaunch: function() {
			console.log('星栖 App Launch')
			// 恢复消息已读状态（铃铛红点不再因重启重新变红）
			restoreMessageRead()
			// 先恢复上次登录状态，再拉取数据
			restoreLogin()
			// 登录后立即建立聊天长连接，两台设备之间可实时收发消息
			if (state.user && state.user.id) resumeChat(state.user.id)
			// 启动时尝试从后端拉取数据，失败则自动沿用本地演示数据，界面不受影响
			syncStore()
		},
		onShow: function() {
			console.log('星栖 App Show')
		},
		onHide: function() {
			console.log('星栖 App Hide')
		}
	}
</script>

<style>
	/* ============ 主题变量（来自 demo3.0） ============ */
	page {
		--y: #FFC531;
		--y2: #FFB300;
		--y-soft: #FFF6DF;
		--y-line: #FFE2A0;
		--bg: #FAF8F3;
		--card: #FFFFFF;
		--text: #332E26;
		--muted: #958B79;
		--line: #EFE8DA;
		--red: #E8604C;
		--orange: #F59331;
		--green: #3FA269;
		--blue: #4B8FD6;
		--shadow: 0 4px 16px rgba(120,90,20,.07);
		background: var(--bg);
		color: var(--text);
		font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
		font-size: 14px;
	}

	view, text, input, textarea, button { box-sizing: border-box; }

	/* ============ 通用布局 ============ */
	.page { min-height: 100vh; padding-bottom: 20rpx; }
	.pad { padding: 24rpx 28rpx; }
	.card { background: var(--card); border-radius: 20rpx; box-shadow: var(--shadow); padding: 24rpx; margin: 20rpx 28rpx; }
	.row { display: flex; align-items: center; gap: 16rpx; }
	.grow { flex: 1; min-width: 0; }
	.muted { color: var(--muted); font-size: 24rpx; }
	.center { text-align: center; }

	/* ============ 状态标签 ============ */
	.tag { display: inline-flex; align-items: center; padding: 4rpx 14rpx; border-radius: 999rpx;
		font-size: 22rpx; line-height: 1.6; background: var(--y-soft); color: #8A6A12; }
	.tag.g { background: #E8F6EE; color: var(--green); }
	.tag.r { background: #FCEBE8; color: var(--red); }
	.tag.b { background: #E9F2FB; color: var(--blue); }
	.tag.y { background: var(--y-soft); color: #8A6A12; }
	.tag.gray { background: #F1EFE8; color: #8C8272; }

	/* ============ 按钮 ============ */
	.btn { display: inline-flex; align-items: center; justify-content: center; height: 80rpx;
		line-height: 1; padding: 0; box-sizing: border-box;
		border-radius: 999rpx; font-size: 28rpx; font-weight: 700; border: none; }
	.btn.y { background: var(--y); color: #3A2E10; }
	.btn.ghost { background: #FFF; color: var(--text); border: 1rpx solid var(--line); }
	.btn.block { display: flex; width: 100%; }

	/* ============ 区块标题 ============ */
	.sec-h { display: flex; align-items: center; justify-content: space-between; margin: 28rpx 28rpx 16rpx; border: none; }
	.sec-h h2, .sec-h .h2 { font-size: 30rpx; font-weight: 700; margin: 0; border: none; border-bottom: none; text-decoration: none; }
	.sec-h .more { font-size: 24rpx; color: var(--y2); }

	/* 首页横向卡片列表隐藏滚动条，避免出现一条黑线 */
	.hscroll .uni-scroll-view::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
	.hscroll .uni-scroll-view { scrollbar-width: none; }

	/* ============ 表单 ============ */
	.field { display: flex; align-items: center; gap: 16rpx; height: 88rpx; background: #FFF;
		border: 1rpx solid var(--line); border-radius: 16rpx; padding: 0 24rpx; margin-bottom: 20rpx; }
	.field input { flex: 1; font-size: 26rpx; }
	.form-label { font-size: 24rpx; color: var(--muted); margin: 20rpx 0 12rpx; }
	textarea { width: 100%; background: #FFF; border: 1rpx solid var(--line); border-radius: 16rpx;
		padding: 20rpx; font-size: 26rpx; min-height: 140rpx; }
	.chips { display: flex; flex-wrap: wrap; gap: 16rpx; }
	.chip { padding: 12rpx 28rpx; border-radius: 999rpx; background: #FFF; border: 1rpx solid var(--line);
		font-size: 24rpx; color: var(--text); }
	.chip.on { background: var(--y-soft); border-color: var(--y); color: #8A6A12; font-weight: 700; }

	/* ============ 列表项 ============ */
	.menu-item { display: flex; align-items: center; gap: 20rpx; padding: 24rpx 28rpx; background: #FFF;
		border-bottom: 1rpx solid var(--line); }
	.menu-item .mi { width: 56rpx; font-size: 36rpx; text-align: center; }
	.menu-item .arrow { color: var(--muted); font-size: 32rpx; }

	/* ============ 骨架页提示 ============ */
	.skeleton-note { margin: 20rpx 28rpx; padding: 20rpx 24rpx; background: var(--y-soft);
		border: 1rpx dashed var(--y-line); border-radius: 16rpx; font-size: 24rpx; color: #8A6A12; line-height: 1.7; }

	/* ============ 底部导航栏（H5） ============ */
	/* #ifdef H5 */
	/* 保持原始高度，只补一层柔和上投影；隐藏默认细边线 */
	uni-tabbar .uni-tabbar {
		border-top: none !important;
		background-color: #FFFFFF !important;
		box-shadow: 0 -6px 20px rgba(74, 58, 30, 0.12) !important;
	}
	uni-tabbar .uni-tabbar-border {
		display: none !important;
		background: transparent !important;
	}
	/* #endif */
</style>
