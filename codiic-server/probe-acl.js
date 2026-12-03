const { PutObjectCommand, PutBucketPolicyCommand, GetBucketPolicyStatusCommand } = require('@aws-sdk/client-s3');
const { s3Client, awsBucket } = require('./build/utils/s3-client.js');
(async () => {
  // 1. Try object-level public-read ACL
  try {
    await s3Client.send(new PutObjectCommand({
      Bucket: awsBucket, Key: 'informatic-themes/catalog/acl-probe.txt',
      Body: 'probe', ContentType: 'text/plain', ACL: 'public-read',
    }));
    console.log('PutObject ACL=public-read: OK');
  } catch (e) { console.log('PutObject ACL=public-read:', e.name, '-', e.message.slice(0, 100)); }
  // 2. Check public access block status
  try {
    const r = await s3Client.send(new GetBucketPolicyStatusCommand({ Bucket: awsBucket }));
    console.log('PolicyStatus IsPublic:', r.PolicyStatus?.IsPublic);
  } catch (e) { console.log('GetBucketPolicyStatus:', e.name, e.message.slice(0, 100)); }
})();
