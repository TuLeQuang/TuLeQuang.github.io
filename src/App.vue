<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import FloatingActions from '@/components/layout/FloatingActions.vue'
import FocusChip from '@/components/layout/FocusChip.vue'
import MobileBottomNav from '@/components/layout/MobileBottomNav.vue'
import GalaxySection from '@/components/sections/GalaxySection.vue'
import PersonalProjectsSection from '@/components/sections/PersonalProjectsSection.vue'
import DualLensProjectsSection from '@/components/sections/DualLensProjectsSection.vue'
import DomainLedgerSection from '@/components/sections/DomainLedgerSection.vue'
import CareerMonographSection from '@/components/sections/CareerMonographSection.vue'
import ContactSection from '@/components/sections/ContactSection.vue'
import ProjectSheet from '@/components/timeline/ProjectSheet.vue'
</script>

<template>
  <AppHeader />
  <main class="w-full pt-14 md:pt-[72px] bg-ivory text-ink">
    <div class="flex flex-col w-full">
      <GalaxySection />
      <PersonalProjectsSection />
      <DualLensProjectsSection />
      <DomainLedgerSection />
      <CareerMonographSection />
      <ContactSection />
    </div>
  </main>
  <!-- Mobile: leave room for the fixed bottom nav (h-16 + safe area) -->
  <AppFooter class="max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]" />
  <FloatingActions />
  <FocusChip />
  <MobileBottomNav />
  <ProjectSheet />
</template>
