<template>
	<view class="petcard" @click="$emit('click', animal)">
		<view class="ph" :style="{ background: animal.bg }">
			<text class="tag g ph-tag">{{ animal.status }}</text>
			<text class="emoji">{{ animal.emoji }}</text>
		</view>
		<view class="info">
			<view class="nm">{{ animal.name }} · {{ animal.age }}</view>
			<view class="ds">{{ animal.temper }} · {{ shortLoc }}</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'animal-card',
	props: {
		animal: { type: Object, required: true }
	},
	computed: {
		shortLoc() {
			return (this.animal.loc || '').split(' · ')[0]
		}
	}
}
</script>

<style scoped>
.petcard { background: #FFF; border-radius: 18rpx; overflow: hidden; box-shadow: var(--shadow); }
.ph { height: 230rpx; position: relative; display: flex; align-items: center; justify-content: center; }
.ph-tag { position: absolute; left: 14rpx; top: 14rpx; z-index: 2; }
.emoji { font-size: 100rpx; line-height: 1; }
.info { padding: 16rpx 18rpx 20rpx; }
.nm { font-size: 26rpx; font-weight: 700; }
.ds { font-size: 22rpx; color: var(--muted); margin-top: 6rpx; }
</style>
