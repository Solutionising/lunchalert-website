angular.module('lunchalert-portal')

.controller('RegisterCtrl', RegisterController);
RegisterController.$inject = ['$scope', '$location', '$rootScope'];
function RegisterController($scope, $location, $rootScope) {
  $scope.user = {};
  $scope.error = {};

  if (!$rootScope.isLoggedIn) { /* redirect if not logged in */
    $location.path('/login');
  }

  /* The Register button presssed */
  $scope.register = function() {
    $scope.error.message = '';

      /* Sanity checks */
      if (!$scope.user.email) {
        $scope.error.message = 'Please enter a valid email address'; return;
      }else if (!$scope.user.password) {
        $scope.error.message = 'Please create a password'; return;
      }else if (!$scope.user.businessName) {
        $scope.error.message = 'Enter your business name as it will appear to customers using the app'; return;
      }
      else if (
        ($scope.user.lat || $scope.user.lon) &&
        (isNaN(parseFloat($scope.user.lat)) || isNaN(parseFloat($scope.user.lon)))
      ) {
        $scope.error.message = 'Enter correct latitude and longitude numbers';
        return;
      }

      let townLocation;
      if ($scope.user.lat && $scope.user.lon) {
        townLocation = new Parse.GeoPoint({
          latitude: parseFloat($scope.user.lat),
          longitude: parseFloat($scope.user.lon),
        });
      }
      Parse.Cloud.run("registerVendorUser", {
        email: $scope.user.email,
        password: $scope.user.password,
        businessName: $scope.user.businessName,
        location: townLocation,
        tagLine: $scope.user.tagLine,
      }, {
        success: function(userId) {
          //$ionicLoading.hide();
          //$rootScope.user = user;
          //$rootScope.isLoggedIn = true;
          /* Move to Home screen, but change the back button to the home button */
          //$ionicHistory.nextViewOptions( {disableBack: true} );
          $scope.error.good = 'User account created. objectId= '+userId;
          //$location.path('/portal');
          $scope.$apply();
        },error: function(err) { /* Registration error */
          //$ionicLoading.hide();
          console.log('Error signing-up\n'+'code: '+err.code+' message: '+err.message +'\n');
          if (err.code === 125) {
            $scope.error.message = 'Please specify a valid email address';
          }else if (err.code === 202) {
            $scope.error.message = 'The email address is already registered';
          }else if (err.code === 100) {
            $scope.error.message = 'Cannot connect to the internet';
            //$ionicLoading.show({template: '<i class="icon ion-close-circled"></i> Cannot connect to the internet', duration: 3000});
          }else{
            $scope.error.message = err.message || "Error registering vendor, code "+err.code;
          }
          $scope.$apply();
        }
      });

  };
}
