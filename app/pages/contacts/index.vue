<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <ContactTable :brand="brand" />
  </BrandGate>
</template>
