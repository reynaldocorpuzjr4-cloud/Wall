/**
 * Security Rules TDD Test Suite (Dirty Dozen Verification)
 * Target: firestore.rules
 *
 * Verifies all 12 adversarial payloads fail with PERMISSION_DENIED under
 * @firebase/rules-unit-testing against the Firebase Firestore Emulator.
 */
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, collection, setDoc, updateDoc, deleteDoc, serverTimestamp, query, where } from 'firebase/firestore';
import fs from 'fs';

let testEnv: RulesTestEnvironment;

export async function runSecurityRulesSuite() {
  testEnv = await initializeTestEnvironment({
    projectId: 'ee-freedom-wall-test',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });

  const userA = testEnv.authenticatedContext('user_a', {
    email: 'studenta@ee.edu',
    email_verified: true,
  });
  const userB = testEnv.authenticatedContext('user_b', {
    email: 'studentb@ee.edu',
    email_verified: true,
  });
  const unverified = testEnv.authenticatedContext('unverified_u', {
    email: 'unverified@ee.edu',
    email_verified: false,
  });
  const admin = testEnv.authenticatedContext('owner_uid', {
    email: 'reynaldocorpuzjr4@gmail.com',
    email_verified: true,
  });

  // 1. Unverified email write must fail
  await assertFails(
    setDoc(doc(unverified.firestore(), 'posts', 'post_1'), {
      id: 'post_1',
      authorId: 'unverified_u',
      authorUsername: 'unverified',
      authorAvatarType: 'library',
      authorAvatarId: 'ee-01',
      categoryId: 'ee_life',
      categoryName: 'EE Life',
      content: 'Unverified write',
      status: 'approved',
      pinned: false,
      commentsDisabled: false,
      reactionCounts: { like: 0, love: 0, haha: 0, sad: 0, angry: 0, total: 0 },
      commentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // 2. Author spoofing must fail
  await assertFails(
    setDoc(doc(userA.firestore(), 'posts', 'post_spoof'), {
      id: 'post_spoof',
      authorId: 'user_b',
      authorUsername: 'studentb',
      authorAvatarType: 'library',
      authorAvatarId: 'ee-02',
      categoryId: 'ee_life',
      categoryName: 'EE Life',
      content: 'Spoofed author',
      status: 'approved',
      pinned: false,
      commentsDisabled: false,
      reactionCounts: { like: 0, love: 0, haha: 0, sad: 0, angry: 0, total: 0 },
      commentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // 3. Self-privilege escalation on publicProfiles must fail
  await assertFails(
    setDoc(doc(userA.firestore(), 'publicProfiles', 'user_a'), {
      userId: 'user_a',
      username: 'voltageboy',
      usernameLower: 'voltageboy',
      avatarType: 'library',
      avatarId: 'ee-01',
      roleBadge: 'EE Admin',
      accountStatus: 'active',
      totalPosts: 0,
      totalComments: 0,
      totalReactions: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // 4. Shadow field injection must fail
  await assertFails(
    updateDoc(doc(userA.firestore(), 'publicProfiles', 'user_a'), {
      isAdmin: true,
    })
  );

  // 5 & 6. PII snooping and listing by non-admin must fail
  await assertFails(getDoc(doc(userA.firestore(), 'privateUsers', 'user_b')));
  await assertFails(getDocs(collection(userA.firestore(), 'privateUsers')));

  // 7. Unauthorized admin creation must fail
  await assertFails(
    setDoc(doc(userA.firestore(), 'admins', 'user_a'), {
      userId: 'user_a',
      email: 'studenta@ee.edu',
      role: 'admin',
      grantedBy: 'user_a',
      createdAt: serverTimestamp(),
    })
  );

  // 8. Backdated timestamp forgery must fail
  await assertFails(
    setDoc(doc(userA.firestore(), 'posts', 'post_backdate'), {
      id: 'post_backdate',
      authorId: 'user_a',
      authorUsername: 'voltageboy',
      authorAvatarType: 'library',
      authorAvatarId: 'ee-01',
      categoryId: 'ee_life',
      categoryName: 'EE Life',
      content: 'Backdated',
      status: 'approved',
      pinned: false,
      commentsDisabled: false,
      reactionCounts: { like: 0, love: 0, haha: 0, sad: 0, angry: 0, total: 0 },
      commentCount: 0,
      createdAt: new Date('2020-01-01'),
      updatedAt: serverTimestamp(),
    })
  );

  // 9. Path ID poisoning must fail
  await assertFails(getDoc(doc(userA.firestore(), 'publicProfiles', 'a'.repeat(200))));

  // 10. Pending/rejected post scraping by non-admin must fail
  await assertFails(
    getDocs(query(collection(userB.firestore(), 'posts'), where('status', '==', 'rejected')))
  );

  // 11. Audit log tampering even by admin must fail
  await assertFails(deleteDoc(doc(admin.firestore(), 'auditLogs', 'log_1')));

  // 12. Valid admin read succeeds
  await assertSucceeds(getDocs(collection(admin.firestore(), 'auditLogs')));

  await testEnv.cleanup();
}
