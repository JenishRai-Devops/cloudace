import { Question, ExamAttempt, DomainAnalytics } from '@/types';

export const DOMAINS = [
  'Cloud Concepts',
  'Security and Compliance',
  'Cloud Technology and Services',
  'Billing, Pricing, and Support',
];

export const DOMAIN_WEIGHTS = {
  'Cloud Concepts': 0.24,
  'Security and Compliance': 0.30,
  'Cloud Technology and Services': 0.34,
  'Billing, Pricing, and Support': 0.12,
};

export function calculateAnalytics(
  attempts: ExamAttempt[],
  bookmarks: string[],
  questions: Question[]
) {
  const attemptsCount = attempts.length;
  const bookmarksCount = bookmarks.length;

  // Initialize domain statistics
  const domainStatsMap = new Map<string, { total: number; attempted: number; correct: number }>();
  DOMAINS.forEach((d) => {
    domainStatsMap.set(d, { total: 0, attempted: 0, correct: 0 });
  });

  // Calculate total questions in each domain
  questions.forEach((q) => {
    const stats = domainStatsMap.get(q.domain);
    if (stats) {
      stats.total += 1;
    }
  });

  // Calculate attempted and correct answers per domain
  attempts.forEach((attempt) => {
    Object.entries(attempt.answers).forEach(([qId, selectedOption]) => {
      const q = questions.find((item) => item.id === qId);
      if (q) {
        const stats = domainStatsMap.get(q.domain);
        if (stats) {
          stats.attempted += 1;
          if (selectedOption === q.correctAnswer) {
            stats.correct += 1;
          }
        }
      }
    });
  });

  const domainAnalytics: DomainAnalytics[] = DOMAINS.map((domainName) => {
    const stats = domainStatsMap.get(domainName) || { total: 0, attempted: 0, correct: 0 };
    return {
      name: domainName,
      totalQuestions: stats.total,
      attempted: stats.attempted,
      correct: stats.correct,
      accuracy: stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0,
    };
  });

  // Calculate Readiness Score:
  // We can weight it: 70% from the average score of the last 3 full mock exams + 30% from overall quiz coverage
  const fullMockAttempts = attempts.filter((a) => a.type === 'full');
  const recentMocks = fullMockAttempts.slice(0, 3);
  const recentMockAvg = recentMocks.length > 0
    ? recentMocks.reduce((sum, a) => sum + a.score, 0) / recentMocks.length
    : 0;

  const otherAttempts = attempts.filter((a) => a.type !== 'full');
  const otherAvg = otherAttempts.length > 0
    ? otherAttempts.reduce((sum, a) => sum + a.score, 0) / otherAttempts.length
    : 0;

  let readinessScore = 0;
  if (recentMocks.length > 0) {
    readinessScore = Math.round(recentMockAvg * 0.7 + (otherAvg || recentMockAvg) * 0.3);
  } else if (attemptsCount > 0) {
    readinessScore = Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attemptsCount);
  }

  // Strong and Weak topics
  const topicStats: { [topic: string]: { attempted: number; correct: number; domain: string } } = {};
  attempts.forEach((attempt) => {
    Object.entries(attempt.answers).forEach(([qId, selectedOption]) => {
      const q = questions.find((item) => item.id === qId);
      if (q) {
        if (!topicStats[q.topic]) {
          topicStats[q.topic] = { attempted: 0, correct: 0, domain: q.domain };
        }
        topicStats[q.topic].attempted += 1;
        if (selectedOption === q.correctAnswer) {
          topicStats[q.topic].correct += 1;
        }
      }
    });
  });

  const strongTopics: string[] = [];
  const weakTopics: string[] = [];

  Object.entries(topicStats).forEach(([topic, stats]) => {
    if (stats.attempted >= 3) {
      const acc = stats.correct / stats.attempted;
      if (acc >= 0.8) {
        strongTopics.push(topic);
      } else if (acc < 0.6) {
        weakTopics.push(topic);
      }
    }
  });

  // Generate dynamic study recommendations
  const recommendations: string[] = [];

  if (attemptsCount === 0) {
    recommendations.push('Kick off your prep by taking a 15-question Practice Quiz to gauge your baseline.');
    recommendations.push('Review the CLF-C02 exam details in the About page to align with the core domains.');
  } else {
    // Find weak domain
    const weakDomain = [...domainAnalytics].sort((a, b) => {
      if (a.attempted === 0 && b.attempted > 0) return 1;
      if (b.attempted === 0 && a.attempted > 0) return -1;
      return a.accuracy - b.accuracy;
    })[0];

    if (weakDomain && (weakDomain.attempted === 0 || weakDomain.accuracy < 70)) {
      recommendations.push(
        `Focus study efforts on the "${weakDomain.name}" domain (Current accuracy: ${weakDomain.accuracy}%).`
      );
    }

    if (weakTopics.length > 0) {
      recommendations.push(`Revise weak sub-topics: ${weakTopics.slice(0, 3).join(', ')}.`);
    }

    if (bookmarksCount > 0) {
      recommendations.push(`You have ${bookmarksCount} bookmarked questions. Review them in the Bookmarks tab.`);
    }

    if (readinessScore < 70) {
      recommendations.push('Aim for an overall readiness score above 70% before attempting the full mock exam.');
    } else {
      recommendations.push('Excellent progress! Simulate a Full 65-Question Mock Exam to test your stamina.');
    }
  }

  return {
    readinessScore,
    attemptsCount,
    bookmarksCount,
    domainAnalytics,
    strongTopics,
    weakTopics,
    recommendations,
  };
}
