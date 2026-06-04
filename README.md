[!OleOle Logo](http://www.oleole.org/modules/core/img/brand/logo_xs.jpg)](http://www.oleole.org/)

##Development working process
1. For the code change, in general, PR must be raised for review and should be merged into develop branch only after approval.
2. Small changes on blocking issues can be merged directly into develop branch without PR as long as it is approved directly.
3. Feature branch should be used in most of cases and the daily progress should be committed and push over as remote feature branch as backup.
4. If for some reasons, the daily work can't be committed or pushed. Developer should summarize the work completed so far and give the explanation on why it can't be committed or merged. 
 
## Test
1. Server API test is a must. Other than the normal logic for the features, the negative tests should be added too to cover the exception cases.
 