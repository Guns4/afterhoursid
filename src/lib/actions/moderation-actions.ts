'use server';

import { auth } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

const REPORT_THRESHOLD = 5; // Number of reports to mark as UNDER_REVIEW

/**
 * Report a post for review
 * When a post reaches the threshold, it will be automatically flagged
 */
export async function reportPost(postId: string, reason?: string) {
  const session = await auth();
  
  if (!session?.user) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    // Check if user already reported this post
    // For now, we'll just increment the report count
    
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return { success: false, message: 'Post not found' };
    }

    // Increment report count
    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        reportCount: {
          increment: 1,
        },
      },
    });

    // If threshold reached, mark as UNDER_REVIEW
    if (updatedPost.reportCount >= REPORT_THRESHOLD) {
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'UNDER_REVIEW',
        },
      });
      
      // In production, send notification to admin
      console.log(`Post ${postId} flagged for review due to ${updatedPost.reportCount} reports`);
    }

    revalidatePath('/');
    
    return { 
      success: true, 
      message: 'Report submitted successfully',
      reportCount: updatedPost.reportCount,
      status: updatedPost.status
    };
  } catch (error) {
    console.error('Error reporting post:', error);
    return { success: false, message: 'Failed to report post' };
  }
}

/**
 * Get reported posts for admin review
 */
export async function getReportedPosts() {
  const session = await auth();
  
  if (!session?.user) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { status: 'UNDER_REVIEW' },
          { reportCount: { gt: 0 } },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
      },
      orderBy: {
        reportCount: 'desc',
      },
    });

    return { success: true, posts };
  } catch (error) {
    console.error('Error fetching reported posts:', error);
    return { success: false, message: 'Failed to fetch reported posts' };
  }
}

/**
 * Approve a post (remove from review)
 */
export async function approvePost(postId: string) {
  const session = await auth();
  
  if (!session?.user) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'ACTIVE',
        reportCount: 0,
      },
    });

    revalidatePath('/');
    revalidatePath('/dashboard/admin');
    
    return { success: true, message: 'Post approved' };
  } catch (error) {
    console.error('Error approving post:', error);
    return { success: false, message: 'Failed to approve post' };
  }
}

/**
 * Reject/delete a post
 */
export async function rejectPost(postId: string) {
  const session = await auth();
  
  if (!session?.user) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    await prisma.post.delete({
      where: { id: postId },
    });

    revalidatePath('/');
    revalidatePath('/dashboard/admin');
    
    return { success: true, message: 'Post deleted' };
  } catch (error) {
    console.error('Error deleting post:', error);
    return { success: false, message: 'Failed to delete post' };
  }
}

/**
 * Track WhatsApp lead click
 */
export async function trackLeadClick(venueId: string, venueUserId: string, source: string = 'profile') {
  const session = await auth();
  
  try {
    const leadClick = await prisma.leadClick.create({
      data: {
        venueId,
        venueUserId,
        userId: session?.user?.id || null,
        source,
        clickData: {
          userAgent: 'server-tracked',
          timestamp: new Date().toISOString(),
        },
      },
    });

    return { success: true, leadId: leadClick.id };
  } catch (error) {
    console.error('Error tracking lead click:', error);
    return { success: false, message: 'Failed to track lead' };
  }
}

/**
 * Get lead analytics for a venue owner
 */
export async function getLeadAnalytics(venueUserId: string, days: number = 30) {
  const session = await auth();
  
  if (!session?.user) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const leads = await prisma.leadClick.findMany({
      where: {
        venueUserId,
        createdAt: {
          gte: startDate,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate stats
    const totalClicks = leads.length;
    const userIds = leads.map((l: { userId: string | null }) => l.userId).filter((id: string | null): id is string => id !== null);
    const uniqueUsers = new Set(userIds).size;
    
    // Group by source
    const bySource: Record<string, number> = {};
    for (const lead of leads) {
      bySource[lead.source] = (bySource[lead.source] || 0) + 1;
    }

    // Group by day
    const byDay: Record<string, number> = {};
    for (const lead of leads) {
      const day = lead.createdAt.toISOString().split('T')[0];
      byDay[day] = (byDay[day] || 0) + 1;
    }

    return {
      success: true,
      analytics: {
        totalClicks,
        uniqueUsers,
        bySource,
        byDay,
      },
    };
  } catch (error) {
    console.error('Error fetching lead analytics:', error);
    return { success: false, message: 'Failed to fetch analytics' };
  }
}
