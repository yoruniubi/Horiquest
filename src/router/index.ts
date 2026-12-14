import { createRouter, createWebHashHistory, type RouteRecordRaw } from "vue-router";
import TodolistPage from "@/pages/Todolist.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "Todolist",
    component: TodolistPage,
  },
  {
    path: "/setting",
    name: "Setting",
    component: () => import("@/pages/Setting.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
