<script setup lang="ts">
const route = useRoute();
const routeLocale = computed(() =>
  typeof route.params.locale === 'string' ? route.params.locale : '',
);

if (routeLocale.value !== 'de') {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' });
}
</script>

<template>
  <PrivacyPolicy locale="de" />
</template>
