<script setup>
import SupportAssistant from './components/SupportAssistant.vue'
import NetworkBackground from './components/NetworkBackground.vue'
import HeroSection from './components/HeroSection.vue'
import StatsSection from './components/StatsSection.vue'
import SiteNotice from './components/SiteNotice.vue'
import ModelList from './components/ModelList.vue'
import FeaturesSection from './components/FeaturesSection.vue'
import QuickStart from './components/QuickStart.vue'
import VipSupport from './components/VipSupport.vue'
</script>

<template>
  <NetworkBackground />
  <main class="container">
    <HeroSection />
    <StatsSection />
    <SiteNotice />
    <ModelList />
    <FeaturesSection />
    <QuickStart />
    <VipSupport />
  </main>
  <SupportAssistant />
</template>
