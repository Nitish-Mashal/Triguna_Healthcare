<template>
    <div class="py-10 px-5">

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-20 text-gray-500 text-lg">
            Loading blog details...
        </div>

        <!-- Blog Details -->
        <div v-else-if="blog" class="max-w-6xl mx-auto mb-12">

            <h1 class="text-3xl font-bold text-gray-800 mb-3">
                {{ blog.meta_title || blog.title || blog.name }}
            </h1>

            <p v-if="blog.short_description" class="mb-6 text-lg text-gray-700">
                {{ blog.short_description }}
            </p>

            <p v-if="blog.modified || blog.creation" class="mb-6 text-sm text-gray-500">
                Last updated: {{ formatDate(blog.modified || blog.creation) }}
            </p>

            <!-- Header Image -->
            <img v-if="blog.header_image" :src="blog.header_image" alt="Blog Image"
                class="w-full h-96 object-cover rounded-lg mb-6" loading="lazy" />

            <!-- Description Headings & Content -->
            <div v-for="(heading, index) in descriptionHeadings" :key="index">
                <h2 v-if="heading" class="text-2xl font-bold text-gray-800 mb-3">
                    {{ heading }}
                </h2>
                <p v-if="descriptions[index]" class="text-gray-700 text-lg leading-relaxed"
                    v-html="descriptions[index]"></p>
            </div>

            <!-- Custom HTML -->
            <div v-if="blog.custom_html" v-html="blog.custom_html"></div>

        </div>

        <!-- Fallback if no blog found -->
        <div v-else class="text-center text-gray-500 py-20">
            Blog not found.
        </div>

    </div>
</template>

<script>
import axios from 'axios'
import { useRoute } from 'vue-router'
import { applySeo, upsertJsonLd, removeJsonLd } from '@/composables/useSeo'
import { blogPostingSchema } from '@/seo/schema'

export default {
    name: "BlogDetails",
    data() {
        return {
            blog: null,
            isLoading: true,
            descriptionHeadings: [],
            descriptions: []
        }
    },
    setup() {
        const route = useRoute()
        return { route }
    },
    mounted() {
        this.fetchBlogDetails()
    },
    unmounted() {
        removeJsonLd('blog-posting-schema')
    },
    methods: {
        formatDate(dateStr) {
            if (!dateStr) return ''
            const date = new Date(dateStr)
            if (Number.isNaN(date.getTime())) return dateStr
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        },

        async fetchBlogDetails() {
            const blogSlug = this.route.params.slug
            if (!blogSlug) {
                this.isLoading = false
                return
            }

            try {
                let blogResult = null

                try {
                    const slugRes = await axios.get('/api/method/bloodtestnearme.api.blogs.get_blog', {
                        params: { slug: blogSlug }
                    })
                    blogResult = slugRes.data?.message?.data?.[0] || slugRes.data?.message || null
                } catch (error) {
                    console.warn('Single-blog endpoint unavailable; using blog collection fallback.', error)
                }

                if (!blogResult) {
                    const res = await axios.get('/api/method/bloodtestnearme.api.blogs.get_blogs')
                    const allBlogs = res.data.message || []
                    blogResult = allBlogs.find(b => b.url === blogSlug || b.name === blogSlug) || null
                }

                this.blog = Array.isArray(blogResult) ? blogResult[0] : blogResult

                if (this.blog) {
                    // Update SEO meta
                    this.updatePageSEO(this.blog)
                    applySeo({
                        title: this.blog.meta_title || this.blog.title || this.blog.name,
                        description: this.blog.meta_description || this.blog.short_description,
                        canonical: `/blogdetails/${blogSlug}`,
                        image: this.blog.header_image
                    })
                    upsertJsonLd('blog-posting-schema', blogPostingSchema(this.blog))

                    // Prepare description headings & contents
                    this.descriptionHeadings = []
                    this.descriptions = []

                    for (let i = 1; i <= 4; i++) {
                        const heading = this.blog[`description_heading_${i}`]
                        const desc = this.blog[`description_${i}`]
                        if (heading || desc) {
                            this.descriptionHeadings.push(heading || '')
                            this.descriptions.push(desc || '')
                        }
                    }
                }
            } catch (err) {
                console.error('Error fetching blog details:', err)
                this.blog = null
            } finally {
                this.isLoading = false
            }
        },

        // ---------------- SEO FUNCTIONS ----------------
        updatePageSEO(data) {
            const title =
                data.meta_title ||
                data.title ||
                `${data.package_name || "Health Checkup"} | Triguna Healthcare`;

            document.title = title;

            this.updateMeta("description", data.meta_description || data.short_description);
            this.updateMeta("keywords", data.meta_keyword);
            this.updateMeta("header_tag", data.header_tag);
        },

        updateMeta(key, content, attr = "name") {
            if (!content) return;
            let meta = document.querySelector(`meta[${attr}='${key}']`);
            if (!meta) {
                meta = document.createElement("meta");
                meta.setAttribute(attr, key);
                document.head.appendChild(meta);
            }
            meta.setAttribute("content", content);
        }
    }
}
</script>
