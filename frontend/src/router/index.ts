import { createRouter, createWebHistory } from 'vue-router';
import SoundboardView from '../views/SoundboardView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'soundboard', component: SoundboardView },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
  ]
});

export default router;
