<template>
  <div>
    <Navbar />
    <router-view />
    <WhatsappFloat />
    <ScrollToTop />
    <Footer />
  </div>
</template>

<script>
import Navbar from './Navbar.vue'
import Footer from './Footer.vue';
import ScrollToTop from './ScrollToTop.vue';
import WhatsappFloat from './WhatsappFloat.vue';

import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { setCanonical, upsertJsonLd } from '@/composables/useSeo'
import { siteGraphSchema } from '@/seo/schema'

const SITE_WIDE_SCHEMA_ID = 'site-wide-schema'

export default {
  components: {
    Navbar,
    ScrollToTop,
    WhatsappFloat,
    Footer
  },

  setup() {
    const route = useRoute()
    const router = useRouter()

    const baseUrl = "https://www.trigunahealthcare.com"

    const updateCanonical = () => {
      const path = router.resolve(route).path
      setCanonical(baseUrl + (path === "/" ? "/" : path))
    }

    // Run when App loads
    onMounted(() => {
      updateCanonical()
      // Sitewide Organization + MedicalBusiness + WebSite graph (once)
      upsertJsonLd(SITE_WIDE_SCHEMA_ID, siteGraphSchema())
    })

    // Run every time the route changes
    watch(route, updateCanonical)
  }
}
</script>


<style>
* {
  font-family: 'Ubuntu', sans-serif;
}
</style>
