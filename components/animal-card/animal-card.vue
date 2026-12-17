<template>
	<view class="petcard" @click="$emit('click', animal)">
		<view class="ph" :style="{ background: animal.bg }">
			<text class="tag y ph-tag">{{ animal.status }}</text>
			<image v-if="animal.cover" class="cover" :src="animal.cover" mode="aspectFill"></image>
			<text v-else class="emoji">{{ animal.emoji }}</text>
		</view>
		<view class="info">
			<view class="card-top">
				<view class="nm">{{ animal.name }} · {{ ageLabel }}</view>
				<text class="tag gray">{{ animal.type }}</text>
			</view>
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
		},
		ageLabel() {
			return String(this.animal.age || '').replace(/(\d+)\s*/, '$1 ')
		}
	}
}
</script>

<style scoped>
.petcard { background: #FFF; border: 1rpx solid var(--line); border-radius: 20rpx; overflow: hidden; box-shadow: var(--shadow); }
.ph { height: 230rpx; position: relative; display: flex; align-items: center; justify-content: center; }
.ph-tag { position: absolute; left: 14rpx; top: 14rpx; z-index: 2; }
.emoji { font-size: 100rpx; line-height: 1; }
.cover { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.info { padding: 16rpx 18rpx 20rpx; }
.card-top { display: flex; align-items: center; gap: 10rpx; }
.nm { font-size: 26rpx; font-weight: 400; }
.ds { font-size: 22rpx; color: var(--muted); margin-top: 6rpx; }
</style>
