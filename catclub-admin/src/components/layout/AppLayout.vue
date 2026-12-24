<script setup>
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
</script>

<template>
  <div class="layout">
    <AppSidebar />
    <div class="layout__main">
      <AppHeader />
      <main class="layout__content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.layout__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.layout__content {
  padding: 24px 28px 40px;
  flex: 1;
}
@media (max-width: 900px) {
  .layout {
    flex-direction: column;
  }
  .layout__content {
    padding: 18px 16px 32px;
  }
}
</style>
