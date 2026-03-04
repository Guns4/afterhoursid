import prisma from './prisma';

/**
 * Soft Delete Utilities
 * Provides functions to safely soft delete and restore data
 */

/**
 * Soft delete a user
 */
export async function softDeleteUser(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
    },
  });
}

/**
 * Restore a soft-deleted user
 */
export async function restoreUser(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isDeleted: false,
      deletedAt: null,
    },
  });
}

/**
 * Soft delete a post
 */
export async function softDeletePost(postId: string) {
  return prisma.post.update({
    where: { id: postId },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
    },
  });
}

/**
 * Restore a soft-deleted post
 */
export async function restorePost(postId: string) {
  return prisma.post.update({
    where: { id: postId },
    data: {
      isDeleted: false,
      deletedAt: null,
    },
  });
}

/**
 * Permanently delete (hard delete) a post
 * Use with caution - this cannot be undone
 */
export async function hardDeletePost(postId: string) {
  return prisma.post.delete({
    where: { id: postId },
  });
}

/**
 * Get soft-deleted users (for admin)
 */
export async function getDeletedUsers() {
  return prisma.user.findMany({
    where: { isDeleted: true },
    orderBy: { deletedAt: 'desc' },
  });
}

/**
 * Get soft-deleted posts (for admin)
 */
export async function getDeletedPosts() {
  return prisma.post.findMany({
    where: { isDeleted: true },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
        },
      },
    },
    orderBy: { deletedAt: 'desc' },
  });
}
