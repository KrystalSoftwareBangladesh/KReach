<template>
  <BrandGate v-slot="{ brand }" needs="contacts.manage">
    <ImportPanel :brand="brand" />
  </BrandGate>
</template>
